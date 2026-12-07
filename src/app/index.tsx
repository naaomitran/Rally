
import { Link } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>
            RALLY<Text style={styles.logoDot}>.</Text>
          </Text>
          <Text style={styles.headerLabel}>PICKLEBALL TRAINING</Text>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.eyebrow}>YOUR GAME, YOUR PROGRESS</Text>
          <Text style={styles.heading}>Play with{'\n'}purpose.</Text>
          <Text style={styles.subtitle}>
            Smarter practices. Better lessons. More confident play.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>How are you using Rally?</Text>

        <Link href={{ pathname: '/builder', params: { mode: 'player' } }} asChild>
          <Pressable style={styles.modeCard}>
            <View style={styles.modeIcon}>
              <Text style={styles.iconText}>↗</Text>
            </View>
            <View style={styles.modeContent}>
              <Text style={styles.modeTitle}>I'm a player</Text>
              <Text style={styles.modeDescription}>
                Build a practice around your goals and available players.
              </Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </Pressable>
        </Link>

        <Link href={{ pathname: '/builder', params: { mode: 'coach' } }} asChild>
          <Pressable style={styles.modeCard}>
            <View style={styles.modeIcon}>
              <Text style={styles.iconText}>✦</Text>
            </View>
            <View style={styles.modeContent}>
              <Text style={styles.modeTitle}>I'm a coach</Text>
              <Text style={styles.modeDescription}>
                Create structured lessons for your students.
              </Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </Pressable>
        </Link>

        <Text style={styles.footer}>ONE SESSION AT A TIME.</Text>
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1.5,
    color: '#172A25',
  },
  logoDot: {
    color: '#A4CB55',
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#7D877F',
  },
  welcome: {
    marginTop: 58,
    marginBottom: 35,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#71834E',
    marginBottom: 14,
  },
  heading: {
    fontSize: 52,
    lineHeight: 57,
    fontWeight: '800',
    letterSpacing: -2.5,
    color: '#172A25',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: '#737C76',
    marginTop: 16,
    maxWidth: 290,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172A25',
    marginBottom: 16,
  },
  modeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECE5',
    marginBottom: 14,
  },
  modeIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#EEF4E4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 25,
    color: '#526D37',
  },
  modeContent: {
    flex: 1,
    marginLeft: 15,
    marginRight: 8,
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#172A25',
  },
  modeDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: '#818982',
    marginTop: 5,
  },
  arrow: {
    fontSize: 21,
    color: '#71834E',
  },
  footer: {
    textAlign: 'center',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#A0A79F',
    marginTop: 35,
  },
});
