import type { Order } from "@/lib/domain";
import { Pressable, Text, View, type ViewProps } from "react-native";

export const TICKET_WIDTH = 320;

export function RowSeparator({
  inset = 0,
  style,
  ...props
}: ViewProps & { inset?: number }) {
  return (
    <View
      style={[{ height: 1, marginLeft: inset, opacity: 0.15 }, style]}
      {...props}
    />
  );
}

export function KitchenRow({
  order,
  onAdvance,
  ...props
}: ViewProps & {
  order: Order;
  now: number;
  onAdvance?: (order: Order) => void | Promise<void>;
}) {
  return (
    <View {...props}>
      <Pressable onPress={() => void onAdvance?.(order)}>
        <Text>{order.id}</Text>
      </Pressable>
    </View>
  );
}

export function ReadyTicket({
  order,
  onHandOver,
  ...props
}: ViewProps & {
  order: Order;
  now: number;
  onHandOver?: (order: Order) => void | Promise<void>;
}) {
  return (
    <View {...props}>
      <Pressable onPress={() => void onHandOver?.(order)}>
        <Text>{order.id}</Text>
      </Pressable>
    </View>
  );
}
