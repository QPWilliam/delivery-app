import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
  StatusBar,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { MaterialIcons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";
import api from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decodePolyline } from "../utils/mapUtils";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const DashboardScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [user, setUser] = useState(null);
  const [directionsResult, setDirectionsResult] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Menu State
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const mapRef = useRef(null);

  // Initial Region (e.g. CDMX) will be updated when data loads
  const [region, setRegion] = useState({
    latitude: 14.486788240723092,
    longitude: -90.48377550084601,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, []),
  );

  const loadDashboardData = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      const currentUser = JSON.parse(userJson);
      setUser(currentUser);

      if (currentUser) {
        // 1. Fetch Assigned Orders
        const response = await api.get(`/orders/assigned/${currentUser.id}`);
        const assignedOrders = response.data;
        setOrders(assignedOrders);

        if (assignedOrders.length > 0) {
          // Calculate Route
          // Origin: Work Location
          // Destination: Last Order
          // Waypoints: Orders in between

          const origin = `${currentUser.work_lat},${currentUser.work_lng}`;
          const lastOrder = assignedOrders[assignedOrders.length - 1];
          const destination = `${lastOrder.lat},${lastOrder.lng}`;

          // Build waypoints string (omit last one as it is destination)
          const waypointsList = assignedOrders
            .slice(0, assignedOrders.length - 1)
            .map((o) => `${o.lat},${o.lng}`);
          const waypoints =
            waypointsList.length > 0
              ? `optimize:true|${waypointsList.join("|")}`
              : "";

          // Fetch Directions from Backend Proxy
          const dirResponse = await api.post("/orders/google-maps/directions", {
            origin,
            destination,
            waypoints,
          });

          if (dirResponse.data.routes.length > 0) {
            const points = decodePolyline(
              dirResponse.data.routes[0].overview_polyline.points,
            );
            setRouteCoordinates(points);

            // Fit map to markers
            const allPoints = [
              {
                latitude: parseFloat(currentUser.work_lat),
                longitude: parseFloat(currentUser.work_lng),
              },
              ...assignedOrders.map((o) => ({
                latitude: parseFloat(o.lat),
                longitude: parseFloat(o.lng),
              })),
            ];

            // Simple centering, in real app use fitToCoordinates
            if (mapRef.current) {
              mapRef.current.fitToCoordinates(allPoints, {
                edgePadding: { top: 100, right: 50, bottom: 200, left: 50 },
                animated: true,
              });
            }
          }
        }
      }
    } catch (error) {
      console.error("Error loading dashboard:", error);
      Alert.alert("Error", "No se pudo cargar la ruta");
    } finally {
      setLoading(false);
    }
  };

  const handleScanPress = () => {
    // Go to first pending order or handle logic
    if (orders.length > 0) {
      navigation.navigate("DeliveryDetail", { order: orders[0] });
    } else {
      Alert.alert("Info", "No hay entregas pendientes");
    }
  };

  const renderOrderCard = ({ item, index }) => {
    return (
      <View style={styles.cardItem}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{index + 1}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.customer_name}</Text>
          <Text style={styles.cardSubtitle} numberOfLines={1}>
            {item.products || "Sin productos"}
          </Text>
          <Text style={styles.cardSubtitle}>{item.address}</Text>
        </View>
        <Text style={styles.etaText}>-- min</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={region}
        customMapStyle={mapStyle}
        onPress={() => setSelectedOrder(null)} // Deselect when clicking map
      >
        {user && (
          <Marker
            coordinate={{
              latitude: parseFloat(user.work_lat),
              longitude: parseFloat(user.work_lng),
            }}
            title="Inicio (Base)"
            item={{ id: "worker" }} // for clustering/etc
          >
            <View
              style={[
                styles.markerBase,
                { backgroundColor: COLORS.textSecondary },
              ]}
            >
              <MaterialIcons name="domain" size={16} color="white" />
            </View>
          </Marker>
        )}

        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={4}
            strokeColor={COLORS.primary}
          />
        )}

        {orders.map((order, index) => (
          <Marker
            key={order.id}
            coordinate={{
              latitude: parseFloat(order.lat),
              longitude: parseFloat(order.lng),
            }}
            title={order.customer_name}
            description={order.address}
            onPress={() => setSelectedOrder(order)}
          >
            <View
              style={
                // Highlight if selected, otherwise check if it's the first order
                selectedOrder?.id === order.id
                  ? styles.markerCurrent
                  : index === 0 && !selectedOrder
                    ? styles.markerCurrent
                    : styles.markerPending
              }
            >
              <Text
                style={[
                  styles.markerText,
                  (selectedOrder?.id === order.id ||
                    (index === 0 && !selectedOrder)) && { color: "white" },
                ]}
              >
                {index + 1}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Header Buttons */}
      <View style={styles.headerButtons}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setIsMenuOpen(true)}
        >
          <MaterialIcons name="menu" size={28} color={COLORS.textMain} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={loadDashboardData}>
          <MaterialIcons name="refresh" size={28} color={COLORS.textMain} />
        </TouchableOpacity>
      </View>

      {/* Current Order Card (Only show current) */}
      <View style={styles.bottomCard}>
        {orders.length > 0 ? (
          <>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>
                {selectedOrder && selectedOrder.id !== orders[0].id
                  ? "Detalles de Orden"
                  : "Próxima Entrega"}
              </Text>
              <View style={styles.etaContainer}>
                <MaterialIcons name="timer" size={16} color="white" />
                <Text style={styles.etaText}>
                  {directionsResult?.routes[0]?.legs[0]?.duration?.text ||
                    "-- min"}
                </Text>
              </View>
            </View>
            <Text style={styles.currentTitle}>
              {(selectedOrder || orders[0]).customer_name}
            </Text>
            <Text style={styles.currentAddr}>
              {(selectedOrder || orders[0]).products || "Sin productos"}
            </Text>
            <Text style={styles.currentAddr}>
              {(selectedOrder || orders[0]).address}
            </Text>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                navigation.navigate("DeliveryDetail", {
                  order: selectedOrder || orders[0],
                })
              }
            >
              <Text style={styles.actionBtnText}>Ver Detalles</Text>
              <MaterialIcons name="arrow-forward" size={20} color="white" />
            </TouchableOpacity>
          </>
        ) : (
          <View style={{ alignItems: "center", paddingVertical: 10 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: COLORS.textMain,
                marginBottom: 8,
              }}
            >
              ¡No hay entregas pendientes!
            </Text>
            <Text style={{ color: COLORS.textSecondary, marginBottom: 16 }}>
              Todo está al día.
            </Text>
            <TouchableOpacity
              style={[styles.actionBtn, { width: "100%" }]}
              onPress={() => navigation.navigate("Report")}
            >
              <Text style={styles.actionBtnText}>Ver Historial</Text>
              <MaterialIcons name="history" size={20} color="white" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Side Menu Overlay */}
      {isMenuOpen && (
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={styles.menuBackdrop}
            activeOpacity={1}
            onPress={() => setIsMenuOpen(false)}
          />
          <View style={styles.menuContainer}>
            <View style={styles.menuHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.username?.charAt(0).toUpperCase() || "D"}
                </Text>
              </View>
              <Text style={styles.menuUsername}>
                {user?.username || "Conductor"}
              </Text>
              <Text style={styles.menuRole}>Repartidor</Text>
            </View>

            <View style={styles.menuItems}>
              <TouchableOpacity style={styles.menuItem}>
                <MaterialIcons
                  name="person"
                  size={24}
                  color={COLORS.textMain}
                />
                <Text style={styles.menuItemText}>Mi Perfil</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <MaterialIcons
                  name="settings"
                  size={24}
                  color={COLORS.textMain}
                />
                <Text style={styles.menuItemText}>Configuración</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={async () => {
                await AsyncStorage.clear();
                navigation.replace("Login");
              }}
            >
              <MaterialIcons name="logout" size={24} color="#EF4444" />
              <Text style={styles.logoutText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

// Simplified Map Style from HTML
const mapStyle = []; // Use default Google Maps style for better color/visibility

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  map: {
    width: width,
    height: height,
    ...StyleSheet.absoluteFillObject,
  },
  headerButtons: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 10,
  },
  iconBtn: {
    backgroundColor: "white",
    padding: 10,
    borderRadius: 50,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    elevation: 3,
  },
  bottomCard: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  etaContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  etaText: { color: "white", fontSize: 12, fontWeight: "bold", marginLeft: 4 },
  currentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.textMain,
    marginBottom: 4,
  },
  currentAddr: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 15 },
  actionBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderRadius: 12,
  },
  actionBtnText: { color: "white", fontWeight: "bold", marginRight: 8 },

  // Menu Styles
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    flexDirection: "row",
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  menuContainer: {
    width: "80%",
    backgroundColor: "white",
    padding: 24,
    paddingTop: 60,
  },
  menuHeader: {
    alignItems: "center",
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.bgApp,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, fontWeight: "bold", color: COLORS.primary },
  menuUsername: { fontSize: 20, fontWeight: "bold", color: COLORS.textMain },
  menuRole: { fontSize: 14, color: COLORS.textSecondary },
  menuItems: { flex: 1 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 16 },
  menuItemText: { fontSize: 16, color: COLORS.textMain, marginLeft: 16 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  logoutText: {
    fontSize: 16,
    color: "#EF4444",
    fontWeight: "bold",
    marginLeft: 16,
  },

  // Marker Styles
  markerBase: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "white",
  },
  markerCurrent: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  markerPending: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "white",
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  markerText: {
    fontWeight: "bold",
    color: COLORS.primary,
  },
});

export default DashboardScreen;
