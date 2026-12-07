
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const skillLevels = ['Beginner', '3.0', '3.5', '4.0', '4.5+'];

const practiceFocuses = [
  'Dinking',
  'Drives',
  'Third-shot drops',
  'Resets',
  'Volleys',
  'Serves',
  'Footwork',
  'Strategy',
];

const durations = [30, 45, 60, 90];
const groupSizes = [1, 2, 3, 4];

export default function BuilderScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode: string }>();

  const isCoach = mode === 'coach';

  const [level, setLevel] = useState('3.5');
  const [focuses, setFocuses] = useState<string[]>(['Dinking']);
  const [duration, setDuration] = useState(60);
  const [groupSize, setGroupSize] = useState(2);

  // Simple initial recommendation based on session duration.
  const maxFocuses =
    duration === 30 ? 1 :
    duration === 45 ? 2 :
    duration === 60 ? 3 : 4;

  const recommendedFocuses = focuses.slice(0, maxFocuses);

  function toggleFocus(focus: string) {
    setFocuses((current) =>
      current.includes(focus)
        ? current.filter((item) => item !== focus)
        : [...current, focus]
    );
  }

  function generatePlan() {
    router.push({
      pathname: '/plan',
      params: {
        mode: isCoach ? 'coach' : 'player',
        level,
        focuses: JSON.stringify(recommendedFocuses),
        duration: String(duration),
        groupSize: String(groupSize),
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>
          RALLY / {isCoach ? 'LESSON PLANNER' : 'PRACTICE PLANNER'}
        </Text>

        <Text style={styles.heading}>
          {isCoach ? 'Plan your lesson.' : 'Build your practice.'}
        </Text>

        <Text style={styles.subtitle}>
          {isCoach
            ? 'Create a lesson tailored to your students.'
            : 'Choose what you want to work on and let Rally help organize your session.'}
        </Text>

        {/* Skill level */}
        <Text style={styles.sectionTitle}>01 — Skill level</Text>
        <View style={styles.options}>
          {skillLevels.map((item) => (
            <Option
              key={item}
              label={item}
              selected={level === item}
              onPress={() => setLevel(item)}
            />
          ))}
        </View>

        {/* Number of players or students */}
        <Text style={styles.sectionTitle}>
          02 — {isCoach ? 'Number of students' : 'Number of players'}
        </Text>
        <View style={styles.options}>
          {groupSizes.map((item) => (
            <Option
              key={item}
              label={`${item} ${item === 1
                ? isCoach ? 'student' : 'player'
                : isCoach ? 'students' : 'players'}`}
              selected={groupSize === item}
              onPress={() => setGroupSize(item)}
            />
          ))}
        </View>

        {/* Practice focus */}
        <Text style={styles.sectionTitle}>03 — What do you want to work on?</Text>
        <Text style={styles.helper}>
          Select multiple areas. Rally will recommend how many to prioritize.
        </Text>

        <View style={styles.options}>
          {practiceFocuses.map((item) => (
            <Option
              key={item}
              label={item}
              selected={focuses.includes(item)}
              onPress={() => toggleFocus(item)}
            />
          ))}
        </View>

        {/* Duration */}
        <Text style={styles.sectionTitle}>04 — Session duration</Text>
        <View style={styles.options}>
          {durations.map((item) => (
            <Option
              key={item}
              label={`${item} min`}
              selected={duration === item}
              onPress={() => setDuration(item)}
            />
          ))}
        </View>

        {/* Recommendation */}
        <View style={styles.recommendation}>
          <Text style={styles.recommendationLabel}>RALLY RECOMMENDS</Text>
          <Text style={styles.recommendationTitle}>
            Focus on up to {maxFocuses} {maxFocuses === 1 ? 'area' : 'areas'}.
          </Text>
          <Text style={styles.recommendationText}>
            Based on your {duration}-minute session, Rally recommends
            prioritizing {recommendedFocuses.length} of your selected
            {focuses.length === 1 ? ' focus' : ' focuses'}.
          </Text>
          {recommendedFocuses.map((item) => (
            <Text key={item} style={styles.recommendationItem}>
              ✓  {item}
            </Text>
          ))}
          {focuses.length > maxFocuses && (
            <Text style={styles.helper}>
              You selected {focuses.length} areas. The remaining areas can
              be saved for another session.
            </Text>
          )}
        </View>

        <Pressable
          style={[
            styles.button,
            (focuses.length === 0) && styles.disabledButton,
          ]}
          disabled={focuses.length === 0}
          onPress={generatePlan}
        >
          <Text style={styles.buttonText}>
            {isCoach ? 'Generate lesson plan' : 'Generate practice plan'} →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Option({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, selected && styles.selectedOption]}
    >
      <Text style={[styles.optionText, selected && styles.selectedText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7F2',
  },
  content: {
    padding: 24,
    paddingBottom: 50,
  },
  back: {
    fontSize: 14,
    fontWeight: '600',
    color: '#71834E',
    marginBottom: 28,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: '#71834E',
    marginBottom: 20,
  },
  heading: {
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '800',
    letterSpacing: -1.8,
    color: '#172A25',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#737C76',
    marginTop: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172A25',
    marginBottom: 12,
    marginTop: 25,
  },
  helper: {
    fontSize: 12,
    lineHeight: 18,
    color: '#818982',
    marginBottom: 12,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  option: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E9E1',
  },
  selectedOption: {
    backgroundColor: '#172A25',
    borderColor: '#172A25',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#56615A',
  },
  selectedText: {
    color: '#FFFFFF',
  },
  recommendation: {
    backgroundColor: '#EAF0E2',
    borderRadius: 15,
    padding: 18,
    marginTop: 30,
  },
  recommendationLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#71834E',
  },
  recommendationTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172A25',
    marginTop: 10,
  },
  recommendationText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#667267',
    marginTop: 7,
    marginBottom: 12,
  },
  recommendationItem: {
    fontSize: 13,
    fontWeight: '600',
    color: '#344C32',
    marginTop: 6,
  },
  button: {
    backgroundColor: '#C8E68B',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.4,
  },
  buttonText: {
    color: '#172A25',
    fontSize: 15,
    fontWeight: '700',
  },
});
