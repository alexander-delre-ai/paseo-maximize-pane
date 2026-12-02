import type { PluginSurfaceProps } from "@getpaseo/plugin/client";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput } from "react-native";
import { getShortcut, saveShortcut, supportsShortcut } from "./web";

export function ShortcutSettings({ theme, layout }: PluginSurfaceProps) {
  const [value, setValue] = useState<string>(getShortcut);
  const [message, setMessage] = useState<string>("");
  const supported: boolean = supportsShortcut();

  const save = (): void => {
    try {
      const shortcut: string = saveShortcut(value);
      setValue(shortcut);
      setMessage(`Saved ${shortcut}. Return to a workspace and focus a pane to try it.`);
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "Could not save the shortcut.");
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.surface0 }}
      contentContainerStyle={{ padding: layout.compact ? 16 : 24, gap: 16 }}
    >
      <Text style={{ color: theme.colors.foreground, fontSize: 20 }}>Maximize pane shortcut</Text>
      <Text style={{ color: theme.colors.foregroundMuted }}>
        Toggle the focused pane between maximized and its original size. Click a pane first if it
        does not have keyboard focus.
      </Text>
      {!supported && (
        <Text style={{ color: theme.colors.foregroundMuted }}>
          Keyboard shortcuts are available in the desktop app and web browser, not native mobile apps.
        </Text>
      )}
      <TextInput
        accessibilityLabel="Maximize pane keyboard shortcut"
        value={value}
        onChangeText={setValue}
        editable={supported}
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={save}
        style={{ padding: 12, borderWidth: 1, borderColor: theme.colors.foregroundMuted, borderRadius: 6, color: theme.colors.foreground }}
      />
      <Text style={{ color: theme.colors.foregroundMuted }}>
        Examples: Ctrl+Shift+M, Meta+Shift+M (Command on macOS), Alt+Enter. Use a combination that
        your browser and operating system do not reserve. Saved on this device.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save maximize pane shortcut"
        disabled={!supported}
        onPress={save}
        style={{ padding: 12, borderRadius: 6, backgroundColor: theme.colors.accent, opacity: supported ? 1 : 0.5 }}
      >
        <Text style={{ color: theme.colors.accentForeground }}>Save shortcut</Text>
      </Pressable>
      <Text accessibilityLiveRegion="polite" style={{ color: theme.colors.foreground }}>{message}</Text>
      <Text style={{ color: theme.colors.foregroundMuted }}>
        This plugin clicks Paseo's existing pane controls. It does nothing while a dialog or menu
        is open. It cannot receive keystrokes inside an embedded browser page. Future Paseo UI
        changes may require a plugin update.
      </Text>
    </ScrollView>
  );
}
