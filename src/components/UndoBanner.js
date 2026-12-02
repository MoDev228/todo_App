import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../hooks/useTheme";

export default function UndoBanner({ message, onUndo }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, insets.bottom), [
    colors,
    insets.bottom,
  ]);

  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Text style={styles.message} numberOfLines={1}>
        {message}
      </Text>
      <Pressable
        onPress={onUndo}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Undo last action"
      >
        {({ pressed }) => (
          <Text style={[styles.action, pressed && styles.actionPressed]}>
            Undo
          </Text>
        )}
      </Pressable>
    </View>
  );
}

function createStyles(colors, bottomInset) {
  return StyleSheet.create({
    banner: {
      position: "absolute",
      left: 16,
      right: 16,
      bottom: bottomInset + 74,
      zIndex: 20,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      shadowColor: colors.shadow,
      shadowOpacity: 0.25,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    message: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
    },
    action: {
      fontSize: 14,
      fontWeight: "800",
      color: colors.primary,
    },
    actionPressed: {
      opacity: 0.6,
    },
  });
}
