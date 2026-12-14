import {
  type PluginPopoverProps,
  type PluginSidebarItemProps,
  useRpc,
} from "@getpaseo/plugin/client";
import { SidebarRow, TextInput, copyText, useToast } from "@getpaseo/plugin/client/ui";
import { type ComponentType, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MAX_SELECTION_LENGTH, translateText, type TranslationTarget } from "../shared/rpc";

import type { TranslationInputProps } from "./translation-input-props";

export function TranslationSidebar({ openPopover }: PluginSidebarItemProps) {
  return <SidebarRow icon="Languages" onPress={() => openPopover(TranslationBox)} />;
}

function TranslationBox({ theme, layout }: PluginPopoverProps) {
  const { colors } = theme;
  const requestTranslation = useRpc(translateText);
  const toast = useToast();
  const [text, setText] = useState("");
  const [target, setTarget] = useState<TranslationTarget>("zh-CN");
  const [translation, setTranslation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const trimmedText = text.trim();
  const tooLong = trimmedText.length > MAX_SELECTION_LENGTH;

  async function submit() {
    if (busy || !trimmedText || tooLong) return;
    setBusy(true);
    setError("");
    setTranslation("");
    try {
      const result = await requestTranslation({ text: trimmedText, target });
      setTranslation(result.translation);
    } catch {
      setError("翻译失败，请稍后重试。");
    } finally {
      setBusy(false);
    }
  }

  function changeText(value: string) {
    setText(value);
    setTranslation("");
    setError("");
  }

  const WebTranslationInput =
    layout.platform === "web"
      ? (
          require("./web/translation-input") as {
            WebTranslationInput: ComponentType<TranslationInputProps>;
          }
        ).WebTranslationInput
      : null;

  return (
    <View style={[styles.box, { backgroundColor: colors.surface0 }]}>
      <View style={styles.row}>
        {(
          [
            ["zh-CN", "英 → 中"],
            ["en", "中 → 英"],
          ] as const
        ).map(([value, label]) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: target === value }}
            disabled={busy}
            onPress={() => {
              setTarget(value);
              setTranslation("");
              setError("");
            }}
            style={[
              styles.button,
              { backgroundColor: target === value ? colors.accent : colors.surface1 },
            ]}
          >
            <Text style={{ color: target === value ? colors.accentForeground : colors.foreground }}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {WebTranslationInput ? (
        <WebTranslationInput
          colors={colors}
          value={text}
          disabled={busy}
          onChange={changeText}
          onError={(message) => toast.error(message)}
        />
      ) : (
        <TextInput
          accessibilityLabel="要翻译的文字"
          placeholder="输入单词或句子"
          placeholderTextColor={colors.foregroundMuted}
          editable={!busy}
          multiline
          value={text}
          onChangeText={changeText}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border }]}
        />
      )}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          disabled={busy || !trimmedText || tooLong}
          onPress={() => void submit()}
          style={[
            styles.button,
            { backgroundColor: colors.accent, opacity: busy || !trimmedText || tooLong ? 0.5 : 1 },
          ]}
        >
          <Text style={{ color: colors.accentForeground }}>{busy ? "翻译中…" : "翻译"}</Text>
        </Pressable>
        {tooLong && (
          <Text style={{ color: colors.statusDanger }}>最多 {MAX_SELECTION_LENGTH} 个字符</Text>
        )}
        {!!translation && (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              void copyText(translation).then(
                () => toast.show("已复制译文"),
                () => toast.error("无法复制译文"),
              )
            }
            style={[styles.button, { backgroundColor: colors.surface1 }]}
          >
            <Text style={{ color: colors.foreground }}>复制译文</Text>
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: colors.statusDanger }}>
          {error}
        </Text>
      )}
      {!!translation && (
        <ScrollView style={[styles.result, { backgroundColor: colors.surface1 }]}>
          <Text selectable style={{ color: colors.foreground }}>
            {translation}
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 12, gap: 10, width: 300, maxWidth: "100%" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: { borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  input: { borderWidth: 1, borderRadius: 6, padding: 8, height: 92, textAlignVertical: "top" },
  result: { borderRadius: 6, padding: 8, maxHeight: 170 },
});
