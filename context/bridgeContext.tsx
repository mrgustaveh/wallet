import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, UseFormReturn } from "react-hook-form";
import { useProvider, useAccount } from "@reown/appkit-react-native";
import { SupportedChains, SupportedTokens } from "@rhino.fi/sdk";
import { getEvmChainAdapterFromProvider } from "@rhino.fi/sdk/adapters/evm";
import { useToast } from "@/hooks/usetoast";
import { rhinoSdk } from "@/helpers/bridge/config";
import { storage } from "@/utils/storage";
import { chains, Chain } from "@/helpers/bridge/chains";

const bridgeStateSchema = z.object({
  kbVisible: z.boolean(),
  bridgeStep: z.enum(["walletconnect", "tokenamountinput", "bridgestatus"]),
  bridgeTokenIn: z.string(),
  bridgeTokenBalance: z.number(),
  bridgeAmount: z.string(),
  bridgeTxStatus: z.enum(["processing", "success", "failed", "none"]),
  bridgeAmountOut: z.number(),
});

type BRIDGE_STATE_SCHEMA_TYPE = z.infer<typeof bridgeStateSchema>;

type sendCtxType = {
  state: UseFormReturn<BRIDGE_STATE_SCHEMA_TYPE>;
  selectedChain: Chain;
  bridgeAndSwapToken: () => Promise<void>;
};

const sendContext = createContext<sendCtxType>({
  state: {} as any,
  selectedChain: {} as Chain,
  bridgeAndSwapToken: async () => Promise.resolve(),
});

export const BridgeContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { showToast } = useToast();
  const accaddress = storage.getString("accaddress");
  const { provider } = useProvider();
  const { address: DEPOSITOR_ADDR, isConnected, chain } = useAccount();

  const bridge_state = useForm<BRIDGE_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(bridgeStateSchema),
    defaultValues: {
      kbVisible: false,
      bridgeStep: "walletconnect",
      bridgeTokenIn: "",
      bridgeTokenBalance: 0,
      bridgeAmount: "",
      bridgeAmountOut: 0,
      bridgeTxStatus: "none",
    },
  });

  const AMOUNT = bridge_state.watch("bridgeAmount");
  const TOKEN_IN = bridge_state.watch("bridgeTokenIn");

  const selectedChain = useMemo(() => {
    if (!chain || chain == undefined) return chains[0];
    return chains.find((_chain) => _chain?.chain_id === chain?.id.toString());
  }, [chain]);

  const bridgeAndSwapToken = async () => {
    if (!isConnected) {
      showToast("ERROR", "Please connect your wallet first");
      return;
    }

    bridge_state.setValue("bridgeTxStatus", "processing");
    const preparedBridge = await rhinoSdk.prepareBridge(
      {
        type: "bridgeSwap",
        amount: AMOUNT,
        tokenIn: TOKEN_IN,
        tokenOut: SupportedTokens.USDC,
        chainIn: selectedChain?.name!,
        chainOut: SupportedChains.STARKNET,
        depositor: DEPOSITOR_ADDR!,
        recipient: accaddress!,
        mode: "pay",
      },
      {
        getChainAdapter: (chainConfig) =>
          getEvmChainAdapterFromProvider(provider!, chainConfig),
      }
    );

    switch (preparedBridge.type) {
      case "no-approval-needed":
        const bridgeResult = await preparedBridge.bridge();
        bridge_state.setValue("bridgeTxStatus", "success");
        showToast("SUCCESS", "The transaction was completed successfully");
        break;
      case "approval-needed":
        const approvalResult = await preparedBridge.approve();
        if (approvalResult.type === "success") {
          const bridgeResult = await approvalResult.bridge();
          bridge_state.setValue("bridgeTxStatus", "success");
          showToast("SUCCESS", "The transaction was completed successfully");
        } else {
          bridge_state.setValue("bridgeTxStatus", "failed");
          showToast("ERROR", "Approval required to complete the transaction");
        }
        break;
      case "error":
        bridge_state.setValue("bridgeTxStatus", "failed");
        showToast("ERROR", "Transaction failed, please try again");
        break;
    }
  };

  const getBridgeQuote = useCallback(async () => {
    const quote = await rhinoSdk.api.bridge.getPublicQuote({
      token: TOKEN_IN,
      chainIn: selectedChain?.name!,
      chainOut: SupportedChains.STARKNET,
      amount: AMOUNT,
      mode: "pay",
    });
    bridge_state.setValue(
      "bridgeAmountOut",
      quote?.data?.receiveAmountUsd ?? 0
    );
  }, [AMOUNT, TOKEN_IN]);

  useEffect(() => {
    getBridgeQuote();
  }, [AMOUNT, TOKEN_IN]);

  return (
    <sendContext.Provider
      value={{
        state: bridge_state,
        bridgeAndSwapToken,
        selectedChain: selectedChain!,
      }}
    >
      {children}
    </sendContext.Provider>
  );
};

export const useBridgeCtx = () => useContext(sendContext);
