import { useState } from "react";

export const useDialog = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const openDialog = () => {
    setIsOpen(true);
  };

  const hideDialog = () => {
    setIsOpen(false);
  };

  return {
    isOpen,
    openDialog,
    hideDialog,
  };
};
