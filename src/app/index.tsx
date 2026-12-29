import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { useEntrance } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

type Category = "All" | "Cakes" | "Pastries" | "Savory";
type TabKey = "showcase" | "orders" | "explore";

type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  description: string;
  badge?: string;
};

type OrderItem = {
  product: Product;
  qty: number;
};

const CATEGORIES: Category[] = ["All", "Cakes", "Pastries", "Savory"];

const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Artisanal Croissant",
    category: "Savory",
    price: 14.5,
    description: "Flaky laminated dough made with French butter, baked fresh.",
    badge: "Best seller",
  },
  {
    id: "2",
    name: "Red Velvet Cake",
    category: "Cakes",
    price: 22.0,
    description: "Generous slice finished with light cream cheese frosting.",
    badge: "Featured",
  },
  {
    id: "3",
    name: "Pistachio Éclair",
    category: "Pastries",
    price: 18.9,
    description: "Crisp choux pastry filled with roasted pistachio cream.",
  },
  {
    id: "4",
    name: "Leek Quiche",
    category: "Savory",
    price: 19.5,
    description: "Buttery shortcrust base with creamy cheese and leek filling.",
  },
  {
    id: "5",
    name: "Berry Tartlet",
    category: "Pastries",
    price: 16.0,
    description: "Pastry cream topped with fresh seasonal berries.",
  },
  {
    id: "6",
    name: "Belgian Carrot Cake",
    category: "Cakes",
    price: 20.0,
    description: "Finished with bittersweet dark chocolate ganache.",
  },
];

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export default function HomeScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const enter = useEntrance("home");

  const accent = colors.primary ?? "#B45309";
  const accentForeground = colors.primaryForeground ?? "#FFFFFF";
  const textPrimary = colors.foreground ?? "#1C1917";
  const surfaceBg = colors.background ?? "#FAF7F2";
  const surfaceCard = colors.card ?? "#FFFFFF";
  const surfaceBorder = colors.border ?? "#E7E5E4";

  const [activeTab, setActiveTab] = useState<TabKey>("showcase");
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [cart, setCart] = useState<Record<string, OrderItem>>({});

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const orderItems = useMemo(() => Object.values(cart), [cart]);
  const totalItems = useMemo(
    () => orderItems.reduce((sum, item) => sum + item.qty, 0),
    [orderItems],
  );
  const totalPrice = useMemo(
    () =>
      orderItems.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [orderItems],
  );

  function addToOrder(product: Product) {
    setCart((prev) => {
      const current = prev[product.id];
      return {
        ...prev,
        [product.id]: {
          product,
          qty: current ? current.qty + 1 : 1,
        },
      };
    });
  }

  function removeFromOrder(productId: string) {
    setCart((prev) => {
      const current = prev[productId];
      if (!current) return prev;
      if (current.qty <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return {
        ...prev,
        [productId]: { ...current, qty: current.qty - 1 },
      };
    });
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: surfaceBg }]}>
      <View style={styles.container}>
        {/* Header */}
        <Animated.View entering={enter(0)} style={styles.header}>
          <View>
            <Text style={[styles.brandEyebrow, { color: accent }]}>PASTRY</Text>
            <Text style={[styles.title, { color: textPrimary }]}>
              {activeTab === "showcase"
                ? "Today's Showcase"
                : activeTab === "orders"
                  ? "Your Order"
                  : "Explore"}
            </Text>
          </View>

          <Pressable
            onPress={() => setActiveTab("orders")}
            style={[
              styles.cartPill,
              {
                backgroundColor: surfaceCard,
                borderColor: surfaceBorder,
              },
            ]}
          >
            <Text style={{ color: textPrimary, fontWeight: "600" }}>
              Order ({totalItems})
            </Text>
          </Pressable>
        </Animated.View>

        {/* Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === "showcase" && (
            <>
              {/* Category filter */}
              <Animated.View entering={enter(1)}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoriesRow}
                >
                  {CATEGORIES.map((category) => {
                    const active = category === selectedCategory;
                    return (
                      <Pressable
                        key={category}
                        onPress={() => setSelectedCategory(category)}
                        style={[
                          styles.categoryChip,
                          {
                            backgroundColor: active ? accent : surfaceCard,
                            borderColor: active ? accent : surfaceBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryLabel,
                            {
                              color: active ? accentForeground : textPrimary,
                            },
                          ]}
                        >
                          {category}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </Animated.View>

              {/* Product grid */}
              <View style={styles.productsGrid}>
                {filteredProducts.map((product, index) => {
                  const qty = cart[product.id]?.qty ?? 0;
                  return (
                    <Animated.View
                      key={product.id}
                      entering={enter(index + 2)}
                      style={styles.productWrapper}
                    >
                      <Card
                        style={[
                          styles.productCard,
                          {
                            backgroundColor: surfaceCard,
                            borderColor: surfaceBorder,
                          },
                        ]}
                      >
                        <View style={styles.productHeader}>
                          <Text
                            style={[styles.productCategory, { color: accent }]}
                          >
                            {product.category.toUpperCase()}
                          </Text>
                          {product.badge && (
                            <View
                              style={[
                                styles.badge,
                                { backgroundColor: "#FEF3C7" },
                              ]}
                            >
                              <Text style={styles.badgeText}>
                                {product.badge}
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text
                          style={[styles.productName, { color: textPrimary }]}
                        >
                          {product.name}
                        </Text>
                        <Text style={styles.productDescription}>
                          {product.description}
                        </Text>

                        <View style={styles.productFooter}>
                          <Text
                            style={[
                              styles.productPrice,
                              { color: textPrimary },
                            ]}
                          >
                            {formatCurrency(product.price)}
                          </Text>

                          {qty > 0 ? (
                            <View style={styles.qtyControl}>
                              <Pressable
                                onPress={() => removeFromOrder(product.id)}
                                style={styles.qtyBtn}
                              >
                                <Text style={styles.qtyBtnText}>-</Text>
                              </Pressable>
                              <Text style={styles.qtyText}>{qty}</Text>
                              <Pressable
                                onPress={() => addToOrder(product)}
                                style={styles.qtyBtn}
                              >
                                <Text style={styles.qtyBtnText}>+</Text>
                              </Pressable>
                            </View>
                          ) : (
                            <Button
                              onPress={() => addToOrder(product)}
                              style={[
                                styles.addBtn,
                                { backgroundColor: accent },
                              ]}
                            >
                              Add
                            </Button>
                          )}
                        </View>
                      </Card>
                    </Animated.View>
                  );
                })}
              </View>
            </>
          )}

          {activeTab === "orders" && (
            <Animated.View entering={enter(1)} style={styles.ordersSection}>
              {orderItems.length === 0 ? (
                <Card
                  style={[
                    styles.emptyCard,
                    {
                      backgroundColor: surfaceCard,
                      borderColor: surfaceBorder,
                    },
                  ]}
                >
                  <Text style={[styles.emptyTitle, { color: textPrimary }]}>
                    Your order is empty
                  </Text>
                  <Text style={styles.productDescription}>
                    Pick cakes, pastries, or savory items from the showcase to
                    get started.
                  </Text>
                  <Button
                    onPress={() => setActiveTab("showcase")}
                    style={[styles.primaryBtn, { backgroundColor: accent }]}
                  >
                    Browse showcase
                  </Button>
                </Card>
              ) : (
                <>
                  {orderItems.map(({ product, qty }) => (
                    <Card
                      key={product.id}
                      style={[
                        styles.orderRow,
                        {
                          backgroundColor: surfaceCard,
                          borderColor: surfaceBorder,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[styles.productName, { color: textPrimary }]}
                        >
                          {product.name}
                        </Text>
                        <Text style={styles.productDescription}>
                          {qty}x {formatCurrency(product.price)}
                        </Text>
                      </View>
                      <View style={styles.qtyControl}>
                        <Pressable
                          onPress={() => removeFromOrder(product.id)}
                          style={styles.qtyBtn}
                        >
                          <Text style={styles.qtyBtnText}>-</Text>
                        </Pressable>
                        <Text style={styles.qtyText}>{qty}</Text>
                        <Pressable
                          onPress={() => addToOrder(product)}
                          style={styles.qtyBtn}
                        >
                          <Text style={styles.qtyBtnText}>+</Text>
                        </Pressable>
                      </View>
                    </Card>
                  ))}

                  <Card
                    style={[
                      styles.summaryCard,
                      {
                        backgroundColor: surfaceCard,
                        borderColor: surfaceBorder,
                      },
                    ]}
                  >
                    <View style={styles.summaryRow}>
                      <Text style={styles.productDescription}>Total</Text>
                      <Text
                        style={[styles.productPrice, { color: textPrimary }]}
                      >
                        {formatCurrency(totalPrice)}
                      </Text>
                    </View>
                    <Button
                      onPress={() => setCart({})}
                      style={[styles.primaryBtn, { backgroundColor: accent }]}
                    >
                      Place order
                    </Button>
                  </Card>
                </>
              )}
            </Animated.View>
          )}
        </ScrollView>

        {/* Floating bottom navigation bar */}
        <View style={styles.floatingBarContainer}>
          <View
            style={[
              styles.floatingBar,
              {
                backgroundColor: surfaceCard,
                borderColor: surfaceBorder,
              },
            ]}
          >
            {(
              [
                { key: "showcase", label: "Showcase" },
                { key: "orders", label: `Orders (${totalItems})` },
                { key: "explore", label: "Explore" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    if (tab.key === "explore") {
                      router.push("/explore");
                      return;
                    }
                    setActiveTab(tab.key);
                  }}
                  style={[
                    styles.tabItem,
                    active && { backgroundColor: accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      {
                        color: active ? accentForeground : textPrimary,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 2,
  },
  cartPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  categoriesRow: {
    gap: 8,
    paddingVertical: 12,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  productsGrid: {
    gap: 12,
    marginTop: 4,
    ...(Platform.OS === "web"
      ? {
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
        }
      : {}),
  },
  productWrapper: {
    width: Platform.OS === "web" ? "48.8%" : "100%",
  },
  productCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productCategory: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#92400E",
  },
  productName: {
    fontSize: 17,
    fontWeight: "700",
  },
  productDescription: {
    fontSize: 14,
    color: "#78716C",
    lineHeight: 20,
  },
  productFooter: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#F5F5F4",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1C1917",
  },
  qtyText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1C1917",
  },
  ordersSection: {
    gap: 12,
    marginTop: 8,
  },
  emptyCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  orderRow: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  floatingBarContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 20,
    alignItems: "center",
  },
  floatingBar: {
    flexDirection: "row",
    padding: 6,
    borderRadius: 999,
    borderWidth: 1,
    gap: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tabItem: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
});
