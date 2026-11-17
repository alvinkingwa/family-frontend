import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
} from "react-native";
import { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { treeService } from "../../services";
import { GhostMember } from "@/types";
import { Avatar, Badge, Card, LoadingSpinner, EmptyState, Button, Input, ErrorMessage } from "../../components/common";
import { colors } from "../../constants";

export default function GhostMembersScreen() {
  const [ghosts, setGhosts] = useState<GhostMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigation = useNavigation<any>();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    date_of_death: "",
    household_id: "",
    relationship_type_id: "",
  });

  const fetchGhosts = async () => {
    try {
      const res = await treeService.listGhosts();
      setGhosts(res.ghosts);
    } catch (err) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchGhosts();
  }, []);

  const onSave = async () => {
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError("First and last name are required");
      return;
    }
    try {
      setSaving(true);
      setError("");
      await treeService.createGhost({
        first_name: form.first_name,
        last_name: form.last_name,
        date_of_birth: form.date_of_birth || undefined,
        date_of_death: form.date_of_death || undefined,
        household_id: form.household_id || undefined,
        relationship_type_id: form.relationship_type_id || undefined,
      });
      setShowModal(false);
      setForm({ first_name: "", last_name: "", date_of_birth: "", date_of_death: "", household_id: "", relationship_type_id: "" });
      fetchGhosts();
    } catch (err: any) {
      setError(err.message ?? "Failed to create ghost member");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      {/* header */}
      <View className="bg-primary px-6 pt-14 pb-6">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="w-8 h-8 rounded-full bg-white/20 items-center justify-center"
            >
              <Text className="text-white">←</Text>
            </TouchableOpacity>
            <Text className="text-white text-xl font-medium">Ghost members</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            className="bg-white/15 px-3 py-1.5 rounded-full"
          >
            <Text className="text-white text-sm">+ Add</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-primary-lighter text-sm mt-2">
          Historical ancestors and cross-family relatives
        </Text>
      </View>

      {loading ? (
        <LoadingSpinner fullScreen message="Loading ghost members..." />
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchGhosts(); }}
              tintColor={colors.primary.DEFAULT}
            />
          }
        >
          <View className="px-6 pt-4 pb-8">
            {ghosts.length === 0 ? (
              <EmptyState
                title="No ghost members yet"
                message="Add historical ancestors who don't have an account"
                actionLabel="Add ghost member"
                onAction={() => setShowModal(true)}
              />
            ) : (
              <View className="bg-background-card border border-border rounded-2xl overflow-hidden">
                {ghosts.map((ghost, index) => (
                  <View key={ghost.id}>
                    <View className="flex-row items-center gap-3 px-4 py-3">
                      <Avatar
                        firstName={ghost.first_name}
                        lastName={ghost.last_name}
                        isGhost={!ghost.linked_user_id}
                        isDeceased={ghost.is_deceased}
                        size="md"
                      />
                      <View className="flex-1">
                        <Text className="text-text-primary text-sm font-medium">
                          {ghost.first_name} {ghost.last_name}
                        </Text>
                        {ghost.date_of_birth && (
                          <Text className="text-text-muted text-xs">
                            Born: {ghost.date_of_birth}
                          </Text>
                        )}
                        {ghost.date_of_death && (
                          <Text className="text-text-muted text-xs">
                            Died: {ghost.date_of_death}
                          </Text>
                        )}
                      </View>
                      <Badge variant={ghost.linked_user_id ? "adult" : "ghost"} />
                    </View>
                    {index < ghosts.length - 1 && (
                      <View className="h-px bg-border mx-4" />
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* add ghost modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-3xl px-6 pt-6 pb-10">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-text-primary text-lg font-medium">
                Add ghost member
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text className="text-text-muted text-sm">Cancel</Text>
              </TouchableOpacity>
            </View>

            <ErrorMessage message={error} />

            <Input
              label="First name"
              placeholder="e.g. James"
              value={form.first_name}
              onChangeText={(v) => setForm((f) => ({ ...f, first_name: v }))}
            />
            <Input
              label="Last name"
              placeholder="e.g. Kigwa"
              value={form.last_name}
              onChangeText={(v) => setForm((f) => ({ ...f, last_name: v }))}
            />
            <Input
              label="Date of birth (optional)"
              placeholder="YYYY-MM-DD"
              value={form.date_of_birth}
              onChangeText={(v) => setForm((f) => ({ ...f, date_of_birth: v }))}
            />
            <Input
              label="Date of death (optional)"
              placeholder="YYYY-MM-DD"
              value={form.date_of_death}
              onChangeText={(v) => setForm((f) => ({ ...f, date_of_death: v }))}
            />

            <Button
              title="Save ghost member"
              onPress={onSave}
              loading={saving}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}