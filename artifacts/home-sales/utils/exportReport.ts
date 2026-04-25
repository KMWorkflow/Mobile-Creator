import { Platform, Alert } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export async function exportReportAsPdf(html: string, filename: string): Promise<void> {
  if (Platform.OS === "web") {
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 500);
    }
    return;
  }

  try {
    const { uri } = await Print.printToFileAsync({ html, base64: false });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Deel ${filename}`,
        UTI: "com.adobe.pdf",
      });
    } else {
      await Print.printAsync({ uri });
    }
  } catch (err: any) {
    Alert.alert("Exporteren mislukt", err?.message ?? "Er is een fout opgetreden.");
  }
}
