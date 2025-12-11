import LottieView from "lottie-react-native";

interface animProps {
  width?: number;
  height?: number;
}

export const Loading = ({ width = 28, height = 28 }: animProps) => {
  return (
    <LottieView
      autoPlay
      loop
      style={{
        width: width,
        height: height,
      }}
      source={require("./all/loading.json")}
    />
  );
};
