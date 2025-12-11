import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

export const useKeyboard = () => {
  const [keyboardisVisible, setkeyboardisVisible] = useState<boolean>(false);

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  useEffect(() => {
    Keyboard.addListener("keyboardDidShow", () => {
      setkeyboardisVisible(true);
    });
    Keyboard.addListener("keyboardDidHide", () => {
      setkeyboardisVisible(false);
    });

    return () => {
      Keyboard.removeAllListeners("keyboardDidShow");
      Keyboard.removeAllListeners("keyboardDidHide");
    };
  }, [Keyboard]);

  return { keyboardisVisible, dismissKeyboard };
};
