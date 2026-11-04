import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DemoConfig } from '../lib/config';
import { hasLyticsAudiencesCookie } from '../lib/personalize';
import { formatSeconds } from '../lib/watch';
import type { DemoState } from '../useDemo';
import { colors } from '../theme';

type Props = {
  config: DemoConfig;
  state: DemoState;
  onJoin: () => void;
  onLeave: (() => void) | null;
  onReset: () => void;
};

export function PresenterPanel({ config, state, onJoin, onLeave, onReset }: Props) {
  const running = state.timing?.status === 'running';
  const segment = config.lyticsSegment;
  const inSegment = segment && state.membership ? state.membership.segments.includes(segment) : null;

  return (
    <View style={styles.panel}>
      <Text style={styles.heading}>Presenter panel</Text>

      {hasLyticsAudiencesCookie() && (
        <Text style={styles.warn}>
          This browser has a cs-lytics-audiences cookie. It takes priority over the server-side
          flow. Use a clean browser profile.
        </Text>
      )}

      <Row label="Lytics ID" value={`${config.lyticsIdField} = ${state.user?.lyticsId ?? '—'}`} />
      <Row label="Personalize user UID" value={state.user?.userUid ?? '—'} />
      <Row
        label="Lytics membership"
        value={
          state.membershipError
            ? `error: ${state.membershipError}`
            : !state.membership
              ? '—'
              : !state.membership.found
                ? 'profile not in Lytics yet'
                : state.membership.segments.length
                  ? state.membership.segments.join(', ')
                  : 'no API-accessible segments'
        }
        tone={inSegment === null ? undefined : inSegment ? 'good' : undefined}
      />
      {segment ? (
        <Row
          label={`In segment "${segment}"`}
          value={inSegment === null ? '—' : inSegment ? 'yes' : 'no'}
          tone={inSegment ? 'good' : undefined}
        />
      ) : null}
      <Row
        label={`Experience ${config.experienceShortUid}`}
        value={
          state.loadingVariant
            ? 'loading…'
            : state.variant === null
              ? 'default (no variant)'
              : `variant ${state.variant}`
        }
        tone={state.variant === null ? undefined : 'good'}
      />
      <Row
        label="Event → variant"
        value={
          !state.timing
            ? '—'
            : state.timing.status === 'running'
              ? `waiting… ${formatSeconds(state.timing.elapsedMs)} (${state.timing.polls} polls)`
              : state.timing.status === 'changed'
                ? `${formatSeconds(state.timing.elapsedMs)} (${state.timing.polls} polls)`
                : `no change after ${formatSeconds(state.timing.elapsedMs)}`
        }
        tone={
          state.timing?.status === 'changed' ? 'good' : state.timing?.status === 'timeout' ? 'bad' : undefined
        }
      />
      {state.history.length > 1 && (
        <Text style={styles.history}>
          Earlier:{' '}
          {state.history
            .slice(1)
            .map((t) => `${t.action} ${t.status === 'changed' ? formatSeconds(t.elapsedMs) : 'timeout'}`)
            .join(' · ')}
        </Text>
      )}

      {state.error && <Text style={styles.error}>{state.error}</Text>}

      <View style={styles.buttons}>
        <Button label="Join audience" onPress={onJoin} disabled={running || !state.user} primary />
        {onLeave && <Button label="Leave audience" onPress={onLeave} disabled={running || !state.user} />}
        <Button label="Reset user" onPress={onReset} />
      </View>
    </View>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[styles.value, tone === 'good' && { color: '#7ee2a8' }, tone === 'bad' && { color: '#ff8a80' }]}
        selectable
      >
        {value}
      </Text>
    </View>
  );
}

function Button({
  label,
  onPress,
  disabled,
  primary,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.buttonText, primary && { color: colors.panel }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: colors.panel, borderRadius: 16, padding: 16, gap: 10, width: '100%' },
  heading: { color: colors.panelInk, fontSize: 16, fontWeight: '700' },
  row: { gap: 2 },
  label: { color: colors.panelMuted, fontSize: 12 },
  value: { color: colors.panelInk, fontSize: 14, fontFamily: 'monospace' },
  history: { color: colors.panelMuted, fontSize: 12 },
  warn: { color: '#ffd28a', fontSize: 12 },
  error: { color: '#ff8a80', fontSize: 13 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  button: {
    borderWidth: 1,
    borderColor: colors.panelMuted,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  primary: { backgroundColor: '#7ee2a8', borderColor: '#7ee2a8' },
  buttonText: { color: colors.panelInk, fontWeight: '600' },
});
