import { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  BackHandler,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  initDatabase,
  isFavorite,
  addFavorite,
  removeFavorite,
} from "../../src/db/database";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-root-toast";

export default function DetailScreen() {
  const { id, from } = useLocalSearchParams(); // from=favorites nếu mở từ FavoritesScreen
  const router = useRouter();
  const [item, setItem] = useState<any>(null);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await initDatabase();
      const res = await fetch(`https://fakestoreapi.com/products/${id}`);
      const json = await res.json();
      setItem(json);

      const fav = await isFavorite(json.id);
      setIsFav(fav);

      // Lấy gợi ý cùng danh mục
      const relatedRes = await fetch(
        `https://fakestoreapi.com/products/category/${encodeURIComponent(
          json.category
        )}`
      );
      const relatedJson = await relatedRes.json();
      setRelated(relatedJson.filter((p: any) => p.id !== json.id));
      setLoading(false);
    })();
  }, [id]);

  // Handle hardware back button
  useEffect(() => {
    const onBackPress = () => {
      if (from === "favorites") {
        router.replace("/favorites");
        return true;
      }
      return false; // để mặc định quay về Home nếu không phải từ favorites
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );

    return () => subscription.remove();
  }, [from]);

  const toggleFavorite = async () => {
    if (!item) return;

    if (isFav) {
      await removeFavorite(item.id);
      setIsFav(false);
      Toast.show("Removed from favorites", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
        backgroundColor: "#ff3b30",
        textColor: "#fff",
      });
    } else {
      await addFavorite(item.id, item.title, item.image);
      setIsFav(true);
      Toast.show("Added to favorites", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
        backgroundColor: "#34c759",
        textColor: "#fff",
      });
    }
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} />;
  if (!item)
    return (
      <Text style={{ textAlign: "center", marginTop: 50 }}>Item not found</Text>
    );

  return (
    <ScrollView style={{ flex: 1, padding: 16 }}>
      <View style={{ position: "relative" }}>
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          resizeMode="contain"
        />
        <TouchableOpacity
          onPress={toggleFavorite}
          style={styles.favoriteButton}
        >
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={28}
            color={isFav ? "red" : "gray"}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{item.title}</Text>

      <View style={styles.infoRow}>
        <Ionicons name="pricetag-outline" size={18} color="#007AFF" />
        <Text style={styles.price}>${item.price}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="star" size={18} color="#f5c518" />
        <Text style={styles.rating}>
          {item.rating?.rate} ({item.rating?.count} reviews)
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="albums-outline" size={18} color="#555" />
        <Text style={styles.category}>{item.category}</Text>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      {/* Related products */}
      <View
        style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }}
      >
        <Ionicons name="sparkles-outline" size={22} color="#007AFF" />
        <Text style={styles.relatedTitle}> Related Products</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingVertical: 8 }}
      >
        {related.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={styles.relatedItem}
            onPress={() => router.push(`/detail/${p.id}?from=${from || ""}`)}
          >
            <Image
              source={{ uri: p.image }}
              style={styles.relatedImage}
              resizeMode="contain"
            />
            <Text numberOfLines={2} style={styles.relatedText}>
              {p.title}
            </Text>
            <View style={styles.infoRow}>
              <Ionicons name="pricetag-outline" size={14} color="#007AFF" />
              <Text style={styles.relatedPrice}>${p.price}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", height: 280, borderRadius: 10 },
  favoriteButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 20,
    padding: 6,
  },
  title: { fontSize: 20, fontWeight: "bold", marginVertical: 8 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  price: { fontSize: 18, color: "#007AFF" },
  rating: { fontSize: 16, color: "#555" },
  category: { fontSize: 15, color: "#333" },
  description: { fontSize: 15, color: "#444", lineHeight: 22, marginTop: 10 },
  relatedTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#007AFF",
    marginLeft: 5,
  },
  relatedItem: {
    width: 140,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  relatedImage: { width: "100%", height: 100 },
  relatedText: { fontSize: 14, marginTop: 6 },
  relatedPrice: { fontSize: 14, color: "#007AFF" },
});
