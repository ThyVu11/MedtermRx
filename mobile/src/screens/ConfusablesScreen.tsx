import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { colors, spacing, typography } from "../theme";
import { useAppDispatch, useAppSelector } from "../hooks";
import { fetchTerms } from "../features/termsSlice";
import { fetchConfusables } from "../features/confusablesSlice";
import DataStatus from "../components/DataStatus";
import ConfusablePairCard from "../components/ConfusablePairCard";
import { RootStackParamList } from "../types/types";

type Props = NativeStackScreenProps<RootStackParamList, "Confusables">;

export default function ConfusablesScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const terms = useAppSelector((state) => state.terms.items);
  const confusables = useAppSelector((state) => state.confusables.items);
  const confusablesStatus = useAppSelector((state) => state.confusables.status);
  const termsStatus = useAppSelector((state) => state.terms.status);
  const termsById = useMemo(() => new Map(terms.map((term) => [term.id, term])), [terms]);
  const visiblePairs = useMemo(
    () => confusables.filter(({ termAId, termBId }) =>
      termsById.has(termAId) && termsById.has(termBId),
    ),
    [confusables, termsById],
  );

  useEffect(() => {
    if (confusablesStatus === "idle") dispatch(fetchConfusables());
  }, [dispatch, confusablesStatus]);

  const failed = termsStatus === "failed" || confusablesStatus === "failed";
  const loading = termsStatus !== "succeeded" || confusablesStatus !== "succeeded";
  const retry = () => {
    if (termsStatus === "failed") dispatch(fetchTerms());
    if (confusablesStatus === "failed") dispatch(fetchConfusables());
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>High-Risk Confusables</Text>
        <Text style={styles.subtitle}>
          These pairs look or sound almost identical but mean opposite — or
          completely unrelated — things. The highlighted letters are the whole
          difference.
        </Text>
      </View>
      <FlatList
        data={visiblePairs}
        ListEmptyComponent={
          failed ? (
            <DataStatus message="Confusable terms could not be loaded." onRetry={retry} />
          ) : loading ? (
            <DataStatus message="Loading confusable terms…" />
          ) : (
            <Text style={styles.emptyText}>No confusable pairs are available.</Text>
          )
        }
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0 }}
        renderItem={({ item }) => {
          const termA = termsById.get(item.termAId);
          const termB = termsById.get(item.termBId);
          if (!termA || !termB) return null;
          return (
            <ConfusablePairCard
              pair={item}
              termA={termA}
              termB={termB}
              onPressTerm={(termId) =>
                navigation.navigate("TermDetail", { termId })
              }
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: { padding: spacing.lg, paddingBottom: spacing.md },
  title: {
    ...typography.display,
    fontSize: 24,
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  emptyText: {
    textAlign: "center",
    color: colors.textSecondary,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});
