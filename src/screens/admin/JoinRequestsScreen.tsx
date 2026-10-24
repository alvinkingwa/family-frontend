import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { treeService } from "../../services";
import { HouseholdJoinRequest } from "@/types";
import { Avatar, EmptyState, LoadingSpinner } from "../../components/common";
import { colors } from "../../constants";

export default function JoinRequestsScreen() {
  const navigation = useNavigation<any>();
  const [requests, setRequests] = useState<HouseholdJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await treeService.getJoinRequests();
      setRequests(res.requests ?? []);
    } catch (err) {
      console.log("load join requests failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (id: string, approve: boolean) => {
    try {
      setBusyId(id);
      // ASSUMED payload shape: adjust to match ReviewJoinRequest in src/types
      await treeService.reviewJoinRequest(id, {
        action: approve ? "approve" : "reject",
      } as any);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.log("review join request failed:", err);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading requests..." />;

  return (
    <View className="flex-1 bg-background">
      <View className="bg-primary px-6 pt-14 pb-6">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mb-3">
          <Text className="text-primary-lighter text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-2xl font-medium">Join requests</Text>
        <Text className="text-primary-lighter text-sm mt-1">
          {requests.length} pending
        </Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary.DEFAULT}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="No pending requests"
            message="Household join requests will appear here"
          />
        }
        renderItem={({ item }: { item: any }) => (
          <View className="bg-background-card border border-border rounded-2xl p-4">
            <View className="flex-row items-center gap-3 mb-3">
              <Avatar firstName={item.first_name} lastName={item.last_name} size="md" />
              <View className="flex-1">
                <Text className="text-text-primary text-sm font-medium">
                  {item.first_name} {item.last_name}
                </Text>
                <Text className="text-text-muted text-xs">
                  Wants to join {item.household_name}
                </Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <TouchableOpacity
                disabled={busyId === item.id}
                onPress={() => decide(item.id, false)}
                className="flex-1 border border-border rounded-lg py-2 items-center"
              >
                <Text className="text-text-secondary text-sm">Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={busyId === item.id}
                onPress={() => decide(item.id, true)}
                className="flex-1 bg-primary rounded-lg py-2 items-center"
              >
                <Text className="text-white text-sm font-medium">Approve</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}