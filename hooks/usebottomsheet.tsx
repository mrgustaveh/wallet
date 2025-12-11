import { useState } from "react";

export const useBottomSheet = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const openBottomSheet = () => {
    setIsOpen(true);
  };

  const hideBottomSheet = () => {
    setIsOpen(false);
  };

  return {
    isOpen,
    openBottomSheet,
    hideBottomSheet,
  };
};
