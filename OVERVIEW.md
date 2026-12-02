Toggle the focused Paseo pane between maximized and its original layout with a configurable keyboard shortcut. The default is Ctrl+Shift+M on every supported platform.

The plugin activates Paseo's existing Maximize and Restore pane buttons. It does not add an entry to Paseo's built-in Keyboard Shortcuts list.

## Setup

Requires Paseo 0.16.2 or later in the desktop app or a web browser. Native iOS and Android apps are not supported.

Open Settings > Plugins and select the cog beside Maximize pane shortcut. Alternatively, open the Command Center and search for "Configure maximize pane shortcut".

On macOS, enter `Meta+Shift+M` and select Save shortcut to use Command+Shift+M. `Meta` means Command, while `Ctrl` means Control. On Windows and Linux, the default uses Control+Shift+M. Click or focus a pane before pressing the shortcut. Press it again to restore the layout.

## Limits and data access

The shortcut is saved in this app or browser's local storage on the current device. It does not sync between devices or appear in the built-in Keyboard Shortcuts list.

The plugin observes modified key presses and pane focus in the Paseo window to match the configured shortcut. It does not record or transmit keystrokes. It does not read workspace files, access credentials, send network requests, or run daemon-side code.

Dialogs and menus temporarily suppress the shortcut. Browser and operating-system shortcuts may take precedence. Keystrokes inside an embedded browser page do not reach the plugin.

Paseo does not expose a public maximize or keyboard shortcut API. The plugin depends on pane button identifiers checked in app versions 0.16.2 and 0.18.2. Future UI changes may require a plugin update.
