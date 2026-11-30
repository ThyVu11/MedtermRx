import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";

type Props = { message: string; onRetry?: () => void };

export default function DataStatus({ message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      {!onRetry && <ActivityIndicator color={colors.teal} />}
      <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
          <Text style={styles.retry}>Retry</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: spacing.sm, padding: spacing.md },
  message: { color: colors.textSecondary, textAlign: "center" },
  button: { padding: spacing.sm },
  retry: { color: colors.teal, fontWeight: "700" },
});
