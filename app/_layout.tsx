import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Slot } from "expo-router";
import { RootSiblingParent } from "react-native-root-siblings";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#fff" }}
        edges={["top"]}
      >
        {/* Bọc Slot bằng RootSiblingParent */}
        <RootSiblingParent>
          <Slot />
        </RootSiblingParent>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
