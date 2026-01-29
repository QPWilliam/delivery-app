import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";
import api from "../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

const DeliveryDetailScreen = ({ navigation, route }) => {
  const { order } = route.params;
  const [loading, setLoading] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);

  const handleScan = (data) => {
    // Strict validation
    if (data === order.tracking_number) {
      setQrCodeData(data);
      Alert.alert("Éxito", "Código QR válido.");
    } else {
      Alert.alert(
        "Error",
        `Código QR incorrecto.\nEsperado: ${order.tracking_number}\nEscaneado: ${data}`,
      );
    }
  };

  const confirmDelivery = async (status) => {
    if (status === "delivered") {
      if (!qrCodeData) {
        Alert.alert(
          "Requerido",
          "Debes escanear el código QR antes de confirmar la entrega.",
        );
        return;
      }
      if (qrCodeData !== order.tracking_number) {
        Alert.alert(
          "Error",
          "El código escaneado no coincide con el de la orden.",
        );
        return;
      }
    }

    setLoading(true);
    try {
      await api.post(`/orders/${order.id}/status`, {
        status,
        qrData: qrCodeData,
        deliveryProof: "Simulated Proof",
      });
      Alert.alert(
        "Completado",
        `Orden marcada como ${status === "delivered" ? "Exitosa" : "Fallida"}`,
        [{ text: "OK", onPress: () => navigation.popToTop() }],
      );
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo actualizar el estado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle de Entrega</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>EN PROGRESO</Text>
            </View>
            <Text style={styles.tracking}>{order.tracking_number}</Text>
          </View>

          <Text style={styles.customerName}>{order.customer_name}</Text>
          <Text
            style={[
              styles.address,
              { fontWeight: "bold", color: COLORS.primary },
            ]}
          >
            📦 {order.products || "Sin descripción"}
          </Text>
          <Text style={styles.address}>{order.address}</Text>

          <View style={styles.infoRow}>
            <MaterialIcons name="phone" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>+52 55 1234 5678</Text>
            <TouchableOpacity style={styles.actionBtnSmall}>
              <Text style={styles.actionBtnTextSmall}>Llamar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>VALIDACIÓN</Text>

          {qrCodeData ? (
            <View style={styles.scanResult}>
              <MaterialIcons
                name="check-circle"
                size={32}
                color={COLORS.success}
              />
              <Text style={styles.scanText}>
                Código Escaneado: {qrCodeData}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.scanButton}
              onPress={() =>
                navigation.navigate("QRScanner", { onScan: handleScan })
              }
            >
              <MaterialIcons
                name="qr-code-scanner"
                size={32}
                color={COLORS.primary}
              />
              <Text style={styles.scanPrompt}>Escanear Paquete</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.btn, styles.btnSuccess]}
            onPress={() => confirmDelivery("delivered")}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <MaterialIcons name="check" size={24} color="white" />
                <Text style={styles.btnText}>Entrega Exitosa</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.btnFail]}
            onPress={() => confirmDelivery("failed")}
            disabled={loading}
          >
            <MaterialIcons name="close" size={24} color={COLORS.error} />
            <Text style={[styles.btnText, { color: COLORS.error }]}>
              Entrega Fallida
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.textMain,
    marginLeft: 16,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "bold",
  },
  tracking: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  customerName: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.textMain,
    marginBottom: 4,
  },
  address: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textMain,
    flex: 1,
  },
  actionBtnSmall: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnTextSmall: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textMain,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.textSecondary,
    marginBottom: 12,
    letterSpacing: 1,
  },
  scanButton: {
    height: 120,
    backgroundColor: "white",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  scanPrompt: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.primary,
  },
  scanResult: {
    height: 120,
    backgroundColor: "#ECFDF5",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  scanText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#047857",
  },
  actions: {
    gap: 16,
  },
  btn: {
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    elevation: 2,
  },
  btnSuccess: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  btnFail: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
});

export default DeliveryDetailScreen;
