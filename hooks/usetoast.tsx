import { sleep } from "@/utils/sleep";
import { createContext, useContext, useState, ReactNode } from "react";

type variant = "SUCCESS" | "ERROR";

interface toastctxtype {
  isvisible: boolean;
  toastvariant: variant;
  toastmessage: string;
  showToast: (variant: variant, message: string) => void;
}

const toastctxt = createContext<toastctxtype>({} as toastctxtype);

interface providerProps {
  children: ReactNode;
}

export const ToastProvider = ({ children }: providerProps) => {
  const [isvisible, setisvisible] = useState<boolean>(false);
  const [toastvariant, settoastvariant] = useState<variant>("SUCCESS");
  const [toastmessage, settoastmessage] = useState<string>("");

  const showToast = (variant: variant, message: string): void => {
    settoastvariant(variant);
    setisvisible(true);
    settoastmessage(message);

    sleep(4500).then(() => {
      setisvisible(false);
      settoastmessage("");
    });
  };

  const ctxvalue = {
    isvisible,
    toastvariant,
    toastmessage,
    showToast,
  };

  return <toastctxt.Provider value={ctxvalue}>{children}</toastctxt.Provider>;
};

export const useToast = () => useContext<toastctxtype>(toastctxt);
