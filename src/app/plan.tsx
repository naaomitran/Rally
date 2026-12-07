
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generatePlan } from '../lib/generatePlan';

type Drill = {
  name: string;
  focus: string;
  duration: number;
  objective: string;
  setup: string;
  instructions: string[];
  coachingCues: string[];
};

type GeneratedPlan = {
  sessionTitle: string;
  summary: string;
  drills: Drill[];
};

export default function PlanScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    mode?: string;
    level?: string;
    focuses?: string;
    duration?: string;
    groupSize?: string;
  }>();

  const isCoach = params.mode === 'coach';
  const level = params.level ?? '3.5';
  const duration = Number(params.duration ?? 60);
  const groupSize = Number(params.groupSize ?? 2);

  let selectedFocuses: string[];

  try {
    selectedFocuses = params.focuses
      ? JSON.parse(params.focuses)
      : ['Dinking'];
  } catch {
    selectedFocuses = ['Dinking'];
  }

  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadPlan() {
      setLoading(true);
      setError('');
      setPlan(null);

      try {
        const result = await generatePlan({
          mode: isCoach ? 'coach' : 'player',
          level,
          duration,
          groupSize,
          focuses: selectedFocuses,
        });

        if (!Array.isArray(result.drills) || result.drills.length === 0) {
          throw new Error('The AI returned a plan without any drills.');
        }

        if (!cancelled) {
          setPlan(result as GeneratedPlan);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Something went wrong while generating your plan.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPlan();

    return () => {
      cancelled = true;
    };
  }, [
    isCoach,
    level,
    duration,
    groupSize,
    params.focuses,
    retryCount,
  ]);

  const totalDrillMinutes = plan?.drills.reduce(
    (total, drill) => total + drill.duration,
    0
  ) ?? 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>← Edit session</Text>
        </Pressable>

        <Text style={styles.eyebrow}>
          RALLY / {isCoach ? 'LESSON PLAN' : 'PRACTICE PLAN'}
        </Text>

        <Text style={styles.heading}>
          {isCoach ? 'Your lesson.' : 'Your practice.'}
        </Text>

        <Text style={styles.subtitle}>
          {isCoach
            ? 'A personalized lesson for your students.'
            : 'A practice session built around your goals.'}
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>SKILL LEVEL</Text>
              <Text style={styles.summaryValue}>{level}</Text>
            </View>

            <View>
              <Text style={styles.summaryLabel}>DURATION</Text>
              <Text style={styles.summaryValue}>{duration} min</Text>
            </View>

            <View>
              <Text style={styles.summaryLabel}>
                {isCoach ? 'STUDENTS' : 'PLAYERS'}
              </Text>
              <Text style={styles.summaryValue}>{groupSize}</Text>
            </View>
          </View>

          <Text style={styles.summaryFootnote}>
            {selectedFocuses.length} focus{' '}
            {selectedFocuses.length === 1 ? 'area' : 'areas'} selected
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Your selected focuses</Text>

        <View style={styles.focusList}>
          {selectedFocuses.map((focus) => (
            <View key={focus} style={styles.focusChip}>
              <Text style={styles.focusChipText}>{focus}</Text>
            </View>
          ))}
        </View>

        {loading && (
          <View style={styles.statusContainer}>
            <ActivityIndicator size="large" color="#71834E" />
            <Text style={styles.loadingTitle}>
              Building your session...
            </Text>
            <Text style={styles.loadingText}>
              Rally is selecting drills and organizing your practice time.
            </Text>
          </View>
        )}

        {!loading && error !== '' && (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>
              We couldn't generate your plan.
            </Text>

            <Text style={styles.errorText}>{error}</Text>

            <Pressable
              style={styles.button}
              onPress={() => setRetryCount((count) => count + 1)}
            >
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        )}

        {!loading && plan && (
          <>
            <View style={styles.aiIntro}>
              <Text style={styles.aiLabel}>YOUR AI-GENERATED SESSION</Text>
              <Text style={styles.aiTitle}>{plan.sessionTitle}</Text>
              <Text style={styles.aiSummary}>{plan.summary}</Text>
            </View>

            <View style={styles.drillsHeading}>
              <Text style={styles.sectionTitle}>Your drills</Text>
              <Text style={styles.drillCount}>
                {plan.drills.length} DRILLS
              </Text>
            </View>

            {plan.drills.map((drill, index) => (
              <View key={`${drill.name}-${index}`} style={styles.drillCard}>
                <View style={styles.drillTopRow}>
                  <Text style={styles.drillNumber}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>

                  <Text style={styles.drillFocus}>
                    {drill.focus.toUpperCase()}
                  </Text>

                  <Text style={styles.drillDuration}>
                    {drill.duration} MIN
                  </Text>
                </View>

                <Text style={styles.drillName}>{drill.name}</Text>

                <Text style={styles.objective}>
                  {drill.objective}
                </Text>

                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>SETUP</Text>
                  <Text style={styles.detailText}>{drill.setup}</Text>
                </View>

                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>HOW TO RUN IT</Text>

                  {drill.instructions?.map((step, stepIndex) => (
                    <Text key={stepIndex} style={styles.step}>
                      {stepIndex + 1}. {step}
                    </Text>
                  ))}
                </View>

                {drill.coachingCues?.length > 0 && (
                  <View style={styles.detailBlock}>
                    <Text style={styles.detailLabel}>COACHING CUES</Text>

                    {drill.coachingCues.map((cue, cueIndex) => (
                      <Text key={cueIndex} style={styles.cue}>
                        • {cue}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))}

            <View style={styles.timeNote}>
              <Text style={styles.timeNoteTitle}>
                Your session breakdown
              </Text>

              <Text style={styles.timeNoteText}>
                Your drills add up to {totalDrillMinutes} minutes.
                Your total session is {duration} minutes.
                {totalDrillMinutes < duration
                  ? ` That leaves ${duration - totalDrillMinutes} minutes for warm-ups, breaks, transitions, and feedback.`
                  : totalDrillMinutes > duration
                    ? ` The drills exceed your available time by ${totalDrillMinutes - duration} minutes.`
                    : ' Your full session time is allocated.'}
              </Text>
            </View>

            <Pressable
              style={styles.button}
              onPress={() => router.back()}
            >
              <Text style={styles.buttonText}>Adjust my session</Text>
            </Pressable>

            <Pressable
              style={styles.regenerateButton}
              onPress={() => setRetryCount((count) => count + 1)}
            >
              <Text style={styles.regenerateText}>
                ↻ Generate another plan
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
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
    marginBottom: 18,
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
    marginTop: 10,
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: '#172A25',
    borderRadius: 16,
    padding: 18,
    marginBottom: 28,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#B8C5B8',
  },
  summaryValue: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  summaryFootnote: {
    color: '#C8E68B',
    fontSize: 12,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172A25',
    marginBottom: 13,
  },
  focusList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 28,
  },
  focusChip: {
    backgroundColor: '#EAF0E2',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
  },
  focusChipText: {
    color: '#526D37',
    fontSize: 12,
    fontWeight: '600',
  },
  statusContainer: {
    alignItems: 'center',
    paddingVertical: 55,
    paddingHorizontal: 20,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172A25',
    marginTop: 20,
  },
  loadingText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    color: '#737C76',
    marginTop: 8,
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E9ECE5',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172A25',
  },
  errorText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#737C76',
    marginTop: 10,
  },
  aiIntro: {
    backgroundColor: '#EAF0E2',
    borderRadius: 16,
    padding: 18,
    marginBottom: 28,
  },
  aiLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#71834E',
    marginBottom: 9,
  },
  aiTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#172A25',
  },
  aiSummary: {
    fontSize: 13,
    lineHeight: 20,
    color: '#526D37',
    marginTop: 8,
  },
  drillsHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  drillCount: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#71834E',
  },
  drillCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E9ECE5',
  },
  drillTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  drillNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#A4CB55',
    marginRight: 10,
  },
  drillFocus: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#71834E',
  },
  drillDuration: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8A938B',
  },
  drillName: {
    fontSize: 21,
    fontWeight: '800',
    color: '#172A25',
  },
  objective: {
    fontSize: 13,
    lineHeight: 19,
    color: '#737C76',
    marginTop: 7,
    marginBottom: 10,
  },
  detailBlock: {
    marginTop: 15,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: '#71834E',
    marginBottom: 7,
  },
  detailText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#4F5B52',
  },
  step: {
    fontSize: 13,
    lineHeight: 21,
    color: '#4F5B52',
    marginBottom: 5,
  },
  cue: {
    fontSize: 13,
    lineHeight: 21,
    color: '#4F5B52',
    marginBottom: 3,
  },
  timeNote: {
    padding: 17,
    backgroundColor: '#EAF0E2',
    borderRadius: 14,
    marginTop: 10,
  },
  timeNoteTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172A25',
    marginBottom: 7,
  },
  timeNoteText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#667267',
  },
  button: {
    backgroundColor: '#C8E68B',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonText: {
    color: '#172A25',
    fontSize: 15,
    fontWeight: '700',
  },
  regenerateButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 5,
  },
  regenerateText: {
    color: '#71834E',
    fontSize: 14,
    fontWeight: '700',
  },
});
