import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { colors, radii, spacing, typography } from "../theme";
import { getConfusablesForTerm, getTermById } from "../api/terms";
import WordDissector from "../components/WordDissector";
import { generateMnemonic } from "../utils/mnemonicGenerator";
import { loadDeck, addTermToDeck } from "../utils/deckStorage";
import { RootStackParamList, Term } from "../types/types";

type Props = NativeStackScreenProps<RootStackParamList, "TermDetail">;

export default function TermDetailScreen({ route, navigation }: Props) {
  const { termId } = route.params;
  const [confusableTermId, setConfusableTermId] = useState<string | null>(null);
  const [inDeck, setInDeck] = useState(false);
  const [term, setTerm] = useState<Term | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setLoadError(null);

    getConfusablesForTerm(termId)
      .then((pairs) => {
        if (active) setConfusableTermId(pairs.length > 0 ? termId : null);
      })
      .catch(() => {
        if (active) setConfusableTermId(null);
      });

    getTermById(termId)
      .then((result) => {
        if (active) setTerm(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setTerm(null);
          setLoadError(
            error instanceof Error ? error.message : "Unable to load term.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [termId]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadDeck().then((deck) => {
        if (active) setInDeck(deck.some((c) => c.termId === termId));
      });
      return () => {
        active = false;
      };
    }, [termId]),
  );

  if (loading) {
    return (
      <View style={styles.centeredState}>
        <ActivityIndicator color={colors.prefix} />
        <Text style={styles.notFound}>Loading term...</Text>
      </View>
    );
  }

  if (!term) {
    return (
      <View style={styles.centeredState}>
        <Text style={styles.notFound}>{loadError || "Term not found."}</Text>
      </View>
    );
  }

  const mnemonic = generateMnemonic(term);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      <WordDissector
        term={term}
        inDeck={inDeck}
        onAddToDeck={async () => {
          await addTermToDeck(term.id, "manual");
          setInDeck(true);
        }}
      />

      {mnemonic.emojiStrip !== "" && (
        <View style={styles.mnemonicCard}>
          <Text style={styles.mnemonicEyebrow}>
            {mnemonic.generated
              ? "Auto-generated memory anchor"
              : "Memory anchor"}
          </Text>
          <Text style={styles.emojiStrip}>{mnemonic.emojiStrip}</Text>
          <Text style={styles.mnemonicScene}>{mnemonic.scene}</Text>
        </View>
      )}

      {confusableTermId === termId && (
        <View style={styles.confusableAlert}>
          <Text>Related Terms: {term.relatedTerms.join(", ")}</Text>
          <Text style={styles.confusableTitle}>⚠ Has a dangerous twin</Text>
          <Text style={styles.confusableBody}>
            This term is easy to confuse with a look-alike or sound-alike.
            Review the side-by-side comparison before your exam.
          </Text>

          <TouchableOpacity
            style={styles.confusableButton}
            onPress={() => navigation.navigate("Confusables")}
          >
            <Text style={styles.confusableButtonText}>See comparison →</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  centeredState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
  },
  notFound: { padding: spacing.lg, color: colors.textSecondary },
  mnemonicCard: {
    backgroundColor: colors.warningBg,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  mnemonicEyebrow: {
    ...typography.label,
    fontSize: 11,
    color: colors.prefix,
    marginBottom: spacing.sm,
  },
  emojiStrip: { fontSize: 24, marginBottom: spacing.sm },
  mnemonicScene: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  confusableAlert: {
    backgroundColor: colors.dangerBg,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.danger,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  confusableTitle: {
    ...typography.display,
    fontSize: 15,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  confusableBody: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  confusableButton: { alignSelf: "flex-start" },
  confusableButtonText: {
    color: colors.danger,
    fontWeight: "700",
    fontSize: 13,
  },
});
