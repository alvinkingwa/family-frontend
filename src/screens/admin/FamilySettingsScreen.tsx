import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useFamilyStore } from "../../store";
import { familyService } from "../../services"; 

export default function FamilySettingsScreen() {
  const navigation = useNavigation<any>();
  const { currentFamily } = useFamilyStore();
  const [threshold, setThreshold] = useState("18");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    const value = parseInt(threshold, 10);
    if (isNaN(value) || value < 1 || value > 100) {
      setMessage("Enter a valid age between 1 and 100");
      return;
    }
    try {
      setSaving(true);
      setMessage(null);
      // CHANGE: real service call; body key is "threshold" per SetThresholdRequest
      await familyService.setThreshold({ threshold: value });
      setMessage("Saved");
    } catch (err) {
      console.log("save threshold failed:", err);
      setMessage("Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <View className="bg-primary px-6 pt-14 pb-6">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mb-3">
          <Text className="text-primary-lighter text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-2xl font-medium">Family settings</Text>
        <Text className="text-primary-lighter text-sm mt-1">
          {currentFamily?.family_name}
        </Text>
      </View>

      <View className="px-6 pt-6 gap-3">
        <Text className="text-text-primary text-base font-medium">
          Adult age threshold
        </Text>
        <Text className="text-text-muted text-xs">
          Members at or above this age are upgraded to adult by the nightly job.
        </Text>
        <TextInput
          className="bg-background-card border border-border rounded-xl px-4 py-3 text-text-primary"
          keyboardType="number-pad"
          value={threshold}
          onChangeText={setThreshold}
        />
        {message && <Text className="text-text-secondary text-sm">{message}</Text>}
        <TouchableOpacity
          disabled={saving}
          onPress={save}
          className="bg-primary rounded-xl py-3 items-center mt-2"
        >
          <Text className="text-white font-medium">
            {saving ? "Saving..." : "Save"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}