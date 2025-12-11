import { createContext, ReactNode, useContext } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, UseFormReturn } from "react-hook-form";

const sendStateSchema = z.object({
  sendProcessing: z.boolean(),
  usdcBalance: z.number(),
  kesBlance: z.number(),
  selectReceipientId: z.string(),
  selectReceipientAddress: z.string(),
  amountKes: z.number(),
  amountUsdc: z.number(),
  txGasFee: z.number(),
  toggleBalance: z.boolean(),
});

type SEND_STATE_SCHEMA_TYPE = z.infer<typeof sendStateSchema>;

interface sendContext {
  state: UseFormReturn<SEND_STATE_SCHEMA_TYPE>;
}

const sendContext = createContext<sendContext>({
  state: {} as any,
});

export const SendContextProvider = ({ children }: { children: ReactNode }) => {
  const send_state = useForm<SEND_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(sendStateSchema),
    defaultValues: {
      sendProcessing: false,
      usdcBalance: 0,
      kesBlance: 0,
      selectReceipientId: "",
      selectReceipientAddress: "",
      amountKes: 0,
      amountUsdc: 0,
      txGasFee: 0,
      toggleBalance: false,
    },
  });

  return (
    <sendContext.Provider value={{ state: send_state }}>
      {children}
    </sendContext.Provider>
  );
};

export const useSendCtx = () => useContext(sendContext);
