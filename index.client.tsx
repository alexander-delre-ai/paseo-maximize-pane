import type { PluginClientContext } from "@getpaseo/plugin/client";
import { ShortcutSettings } from "./client/settings";
import { installShortcut } from "./client/web";

export default function contribute(client: PluginClientContext): () => void {
  const removeSettings = client.addSettingsScreen({
    id: "shortcut",
    title: "Maximize pane shortcut",
    icon: "Maximize2",
    Component: ShortcutSettings,
  });
  const removeCommand = client.addCommandCenterItem({
    id: "configure-shortcut",
    title: "Configure maximize pane shortcut",
    icon: "Keyboard",
    context: "global",
    keywords: ["maximize", "restore", "pane", "keyboard", "shortcut"],
    onSelect({ openSettings }): void {
      openSettings("shortcut");
    },
  });
  const removeShortcut = installShortcut();
  return (): void => {
    removeShortcut();
    removeCommand();
    removeSettings();
  };
}
