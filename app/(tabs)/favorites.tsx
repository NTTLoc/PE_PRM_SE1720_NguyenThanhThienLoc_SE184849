import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { getFavorites, removeFavorite } from "../../src/db/database";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-root-toast";

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const router = useRouter();

  const loadFavs = async () => {
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch (error) {
      console.error("Load favorites error:", error);
    }
  };

  // Reload favorites mỗi khi màn hình được focus
  useFocusEffect(
    React.useCallback(() => {
      loadFavs();
    }, [])
  );

  // Xóa favorite
  const handleRemoveFavorite = async (id: number) => {
    try {
      await removeFavorite(id);
      Toast.show("Removed from favorites", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
        backgroundColor: "#ff3b30",
        textColor: "#fff",
      });
      loadFavs();
    } catch (error) {
      console.error("Remove favorite error:", error);
    }
  };

  // Điều hướng sang DetailScreen
  const goToDetail = (id: number) => {
    router.push(`/detail/${id}?from=favorites`);
  };

  if (favorites.length === 0)
    return (
      <View style={{ padding: 16 }}>
        <Text>You have no favorites yet 😢</Text>
      </View>
    );

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={{ padding: 12 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.itemContainer}
          onPress={() => goToDetail(item.id)}
        >
          <Image
            source={{ uri: item.image }}
            style={styles.image}
            resizeMode="contain"
          />
          <View style={styles.info}>
            <Text style={styles.title}>{item.title}</Text>
          </View>
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => handleRemoveFavorite(item.id)}
          >
            <Ionicons name="heart" size={24} color="red" />
          </TouchableOpacity>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    padding: 8,
    borderRadius: 10,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: "relative",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
  },
  favoriteButton: {
    padding: 6,
  },
});
