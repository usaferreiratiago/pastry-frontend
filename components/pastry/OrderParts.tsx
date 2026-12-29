import { View, type ViewProps } from "react-native";

export const TICKET_WIDTH = 320;

export function RowSeparator(props: ViewProps) {
  return <View style={{ height: 1, opacity: 0.15 }} {...props} />;
}

export function KitchenRow(props: ViewProps) {
  return <View {...props} />;
}

export function ReadyTicket(props: ViewProps) {
  return <View {...props} />;
}
