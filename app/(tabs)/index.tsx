import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  StyleSheet,
} from "react-native";
import { fetchProducts } from "../../src/api/api";
import { getItems, insertItems, initDatabase } from "../../src/db/database";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons"; // ✅ Icon thật từ Expo

const { width } = Dimensions.get("window");

export default function ListScreen() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(false);
  const [category, setCategory] = useState("all");
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const router = useRouter();

  const sidebarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(sidebarAnim, {
      toValue: sidebarVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [sidebarVisible]);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await loadData();
    })();
  }, []);

  const loadData = async () => {
    try {
      const data = await fetchProducts();
      setItems(data);
      await insertItems(data);
      setLoading(false);
    } catch (_) {
      getItems((local) => {
        if (local.length > 0) setItems(local);
        else setError(true);
        setLoading(false);
      });
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error)
    return (
      <Text style={{ flex: 1, textAlign: "center" }}>
        Could not load data. Please check your connection.
      </Text>
    );

  const categories = ["all", ...new Set(items.map((i) => i.category))];

  const filtered = items.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === "all" || i.category === category)
  );

  const sidebarTranslateX = sidebarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, 0],
  });

  const getCategoryIcon = (cat: string) => {
    if (!cat) return "pricetag-outline";
    switch (cat.toLowerCase()) {
      case "electronics":
        return "phone-portrait-outline";
      case "jewelery":
        return "diamond-outline";
      case "men's clothing":
        return "shirt-outline";
      case "women's clothing":
        return "woman-outline";
      default:
        return "pricetag-outline";
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setSidebarVisible(true)}>
          <Ionicons name="menu" size={28} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product List</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Content */}
      <View style={{ flex: 1, padding: 10 }}>
        <TextInput
          placeholder="Search..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchBox}
        />

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/detail/${item.id}`)}>
              <View style={styles.itemRow}>
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 60, height: 60, marginRight: 10 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "bold" }}>{item.title}</Text>
                  <Text style={{ color: "#007AFF", marginTop: 4 }}>
                    ${item.price}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Sidebar overlay */}
      {sidebarVisible && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setSidebarVisible(false)}
        />
      )}

      {/* Sidebar */}
      <Animated.View
        style={[
          styles.sidebar,
          { transform: [{ translateX: sidebarTranslateX }] },
        ]}
      >
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Categories</Text>
          <TouchableOpacity onPress={() => setSidebarVisible(false)}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {categories.map((c) => (
          <TouchableOpacity
            key={c}
            style={[
              styles.categoryItem,
              category === c && styles.activeCategory,
            ]}
            onPress={() => {
              setCategory(c);
              setSidebarVisible(false);
            }}
          >
            <Ionicons
              name={getCategoryIcon(c)}
              size={20}
              color={category === c ? "#fff" : "#333"}
              style={{ marginRight: 10 }}
            />
            <Text
              style={{
                color: category === c ? "#fff" : "#333",
                fontWeight: "600",
                fontSize: 15,
              }}
            >
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007AFF",
  },
  searchBox: {
    borderWidth: 1,
    padding: 8,
    marginBottom: 10,
    borderRadius: 8,
    borderColor: "#ccc",
  },
  itemRow: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "center",
  },
  sidebar: {
    position: "absolute",
    top: 0,
    left: 0,
    width: width * 0.75,
    height: "100%",
    backgroundColor: "#007AFF",
    paddingTop: 60,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sidebarTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
    paddingHorizontal: 5,
  },
  activeCategory: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 5,
  },
});
