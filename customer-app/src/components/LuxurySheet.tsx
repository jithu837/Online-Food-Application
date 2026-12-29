import React, { useCallback, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { colors, shadows } from '@/theme/tokens';

const isWeb = Platform.OS === 'web';

interface LuxurySheetProps {
  visible: boolean;
  onDismiss: () => void;
  snapPoints: string[];
  children: React.ReactNode;
  footer?: React.ReactNode;
  backdropOpacity?: number;
}

/**
 * Cross-platform sheet primitive:
 * - iOS / Android: uses @gorhom/bottom-sheet BottomSheetModal for native gesture physics
 * - Web: uses an animated React Native Modal sheet so every interaction works reliably
 */
export function LuxurySheet({
  visible,
  onDismiss,
  snapPoints,
  children,
  footer,
  backdropOpacity = 0.42,
}: LuxurySheetProps) {
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (isWeb) return;
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={backdropOpacity}
      />
    ),
    [backdropOpacity]
  );

  const renderFooter = useCallback(
    (props: any) => {
      if (!footer) return null;
      return (
        <BottomSheetFooter {...props} bottomInset={0}>
          {footer}
        </BottomSheetFooter>
      );
    },
    [footer]
  );

  if (isWeb) {
    if (!visible) return null;
    const heightPercent = snapPoints[snapPoints.length - 1] ?? '80%';

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={onDismiss}
        statusBarTranslucent
      >
        <View style={styles.webOverlay}>
          {/* Animated Backdrop */}
          <Animated.View
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(160)}
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: `rgba(28, 25, 23, ${backdropOpacity})` },
            ]}
          >
            <Pressable style={StyleSheet.absoluteFillObject} onPress={onDismiss} />
          </Animated.View>

          {/* Animated Sheet Container */}
          <KeyboardAvoidingView
            behavior="padding"
            style={styles.webSheetHost}
            pointerEvents="box-none"
          >
            <Animated.View
              entering={SlideInDown.springify().damping(22).stiffness(240)}
              exiting={SlideOutDown.duration(180)}
              style={[
                shadows.sheet,
                styles.webSheet,
                { maxHeight: heightPercent as any },
              ]}
            >
              {/* Handle Indicator */}
              <View style={styles.handleWrap}>
                <View style={styles.handle} />
              </View>

              <View style={{ flex: 1, minHeight: 0 }}>{children}</View>

              {footer ? <View style={styles.webFooter}>{footer}</View> : null}
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    );
  }

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      onDismiss={onDismiss}
      backdropComponent={renderBackdrop}
      footerComponent={footer ? renderFooter : undefined}
      enableDynamicSizing={false}
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.nativeBg}
    >
      {children}
    </BottomSheetModal>
  );
}

export function LuxurySheetScrollView(props: ScrollViewProps) {
  if (isWeb) {
    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...props}
      />
    );
  }
  return <BottomSheetScrollView {...(props as any)} />;
}

export function LuxurySheetTextInput(props: TextInputProps) {
  if (isWeb) {
    return <TextInput {...props} />;
  }
  return <BottomSheetTextInput {...(props as any)} />;
}

const styles = StyleSheet.create({
  webOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  webSheetHost: {
    width: '100%',
    maxWidth: 560,
    flex: 1,
    justifyContent: 'flex-end',
  },
  webSheet: {
    width: '100%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    overflow: 'hidden',
    maxHeight: '88%',
  },
  webFooter: {
    width: '100%',
    backgroundColor: colors.background,
  },
  nativeBg: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handle: {
    backgroundColor: colors.borderStrong,
    width: 38,
    height: 4,
    borderRadius: 2,
  },
});
