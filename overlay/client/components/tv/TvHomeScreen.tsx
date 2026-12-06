import React, { useCallback, useMemo } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedText } from "@/components/ThemedText";
import { TVFocusablePressable } from "@/components/TVFocusablePressable";
import { usePlaylist } from "@/context/PlaylistContext";
import { useTheme } from "@/hooks/useTheme";
import { useFlashListFocus } from "@/hooks/useFlashListFocus";
import { Colors, Spacing } from "@/constants/theme";
import { createTvPalette } from "./tvPalette";
import { TvGlass } from "./TvGlass";
import { Channel } from "@/types/playlist";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { TvTabName } from "./TvTopNav";

const placeholderImage = require("../../../assets/images/placeholder-channel.png");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface TvHomeScreenProps {
  onNavigateTab: (tab: TvTabName) => void;
}

export function TvHomeScreen({ onNavigateTab }: TvHomeScreenProps) {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { playlist, favorites, recentChannels } = usePlaylist();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const c = useMemo(() => createTvPalette(theme), [theme]);

  const recentFocus = useFlashListFocus<Channel>();
  const favoriteFocus = useFlashListFocus<Channel>();
  const channelById = useMemo(
    () => new Map(playlist?.channels.map((channel) => [channel.id, channel])),
    [playlist],
  );
  const favoriteIds = useMemo(() => new Set(favorites), [favorites]);

  const favoriteChannelList = useMemo(() => {
    if (!playlist) return [];
    return playlist.channels.filter((channel) => favoriteIds.has(channel.id));
  }, [playlist, favoriteIds]);

  const recentChannelList = useMemo(() => {
    if (!playlist) return [] as Channel[];
    return recentChannels
      .map((id) => channelById.get(id))
      .filter((c): c is Channel => Boolean(c));
  }, [playlist, recentChannels, channelById]);

  const handleChannelPress = useCallback(
    (ch: Channel) => {
      navigation.navigate("Player", { channelId: ch.id });
    },
    [navigation],
  );
  const focusRecent = recentFocus.focusOn;
  const focusFavorite = favoriteFocus.focusOn;
  const renderRecent = useCallback(
    ({ item: channel, index }: { item: Channel; index: number }) => (
      <ChannelCardTv
        channel={channel}
        onPress={() => handleChannelPress(channel)}
        onFocused={() => focusRecent(index)}
      />
    ),
    [focusRecent, handleChannelPress],
  );
  const renderFavorite = useCallback(
    ({ item: channel, index }: { item: Channel; index: number }) => (
      <ChannelCardTv
        channel={channel}
        onPress={() => handleChannelPress(channel)}
        onFocused={() => focusFavorite(index)}
      />
    ),
    [focusFavorite, handleChannelPress],
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <TvGlass radius={26} elevation="high" style={styles.hero}>
        <View style={styles.heroCopy}>
          <View style={styles.heroBadge}>
            <View style={[styles.heroDot, { backgroundColor: c.accent }]} />
            <ThemedText type="caption" style={styles.heroBadgeText}>
              LIQUID GLASS · PRYSM CORE
            </ThemedText>
          </View>
          <ThemedText type="h1" style={styles.heroTitle}>
            Your channels, refracted.
          </ThemedText>
          <ThemedText type="body" style={styles.heroSubtitle}>
            {playlist?.channels.length || 0} channels · {favorites.length}{" "}
            favorites · {playlist?.categories.length || 0} categories
          </ThemedText>
        </View>
        <View style={styles.heroOrb}>
          <Ionicons name="sparkles" size={30} color={c.accent} />
        </View>
      </TvGlass>

      {/* Quick Action Tiles */}
      <View style={styles.quickTilesRow}>
        <QuickTile
          icon="tv"
          title="Live TV"
          subtitle={`${playlist?.channels.length || 0} channels`}
          onPress={() => onNavigateTab("Live TV")}
        />
        <QuickTile
          icon="calendar"
          title="TV Guide"
          subtitle="EPG timeline"
          onPress={() => onNavigateTab("Guide")}
        />
        <QuickTile
          icon="star"
          title="Favorites"
          subtitle={`${favorites.length} channels`}
          onPress={() => onNavigateTab("Favorites")}
        />
        <QuickTile
          icon="search"
          title="Search"
          subtitle="Find any stream"
          onPress={() => onNavigateTab("Search")}
        />
      </View>

      {/* Recently Watched */}
      {recentChannelList.length > 0 && (
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHead}>
            <View style={styles.sectionBar} />
            <ThemedText type="h4" style={styles.sectionTitle}>
              Recently Watched
            </ThemedText>
          </View>
          <FlashList
            ref={recentFocus.listRef}
            data={recentChannelList}
            keyExtractor={(channel) => channel.id}
            horizontal
            contentContainerStyle={styles.channelRow}
            showsHorizontalScrollIndicator={false}
            drawDistance={400}
            onViewableItemsChanged={recentFocus.onViewableItemsChanged}
            renderItem={renderRecent}
          />
        </View>
      )}

      {/* Favorite Channels */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHead}>
          <View style={styles.sectionBar} />
          <ThemedText type="h4" style={styles.sectionTitle}>
            Favorite Channels
          </ThemedText>
        </View>
        {favoriteChannelList.length === 0 ? (
          <ThemedText type="body" style={styles.emptyText}>
            No favorite channels yet. Long-press any channel in Live TV to add
            it.
          </ThemedText>
        ) : (
          <FlashList
            ref={favoriteFocus.listRef}
            data={favoriteChannelList}
            keyExtractor={(channel) => channel.id}
            horizontal
            contentContainerStyle={styles.channelRow}
            showsHorizontalScrollIndicator={false}
            drawDistance={400}
            onViewableItemsChanged={favoriteFocus.onViewableItemsChanged}
            renderItem={renderFavorite}
          />
        )}
      </View>
    </ScrollView>
  );
}

function QuickTile({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const c = useMemo(() => createTvPalette(theme), [theme]);

  return (
    <TVFocusablePressable
      onPress={onPress}
      accessibilityLabel={title}
      baseStyle={styles.quickTile}
      focusedStyle={styles.quickTileFocused}
    >
      <View
        pointerEvents="none"
        style={[styles.cardSheen, { backgroundColor: c.glassHighlight }]}
      />
      <View style={styles.tileIconContainer}>
        <Ionicons name={icon} size={24} color={c.accent} />
      </View>
      <ThemedText type="body" style={styles.tileTitle}>
        {title}
      </ThemedText>
      <ThemedText type="caption" style={styles.tileSubtitle}>
        {subtitle}
      </ThemedText>
    </TVFocusablePressable>
  );
}

const ChannelCardTv = React.memo(function ChannelCardTv({
  channel,
  onPress,
  onFocused,
}: {
  channel: Channel;
  onPress: () => void;
  onFocused: () => void;
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const c = useMemo(() => createTvPalette(theme), [theme]);

  return (
    <TVFocusablePressable
      onPress={onPress}
      onFocusChange={(f) => {
        if (f) onFocused();
      }}
      accessibilityLabel={channel.name}
      baseStyle={styles.channelCard}
      focusedStyle={styles.channelCardFocused}
    >
      <View
        pointerEvents="none"
        style={[styles.cardSheen, { backgroundColor: c.glassHighlight }]}
      />
      <View style={styles.cardLogoBox}>
        <Image
          source={channel.logo ? { uri: channel.logo } : placeholderImage}
          style={styles.cardLogo}
          contentFit="contain"
          placeholder={placeholderImage}
        />
      </View>
      <ThemedText type="small" numberOfLines={1} style={styles.cardChannelName}>
        {channel.name}
      </ThemedText>
      <ThemedText type="caption" numberOfLines={1} style={styles.cardCategory}>
        {channel.group || "Live TV"}
      </ThemedText>
    </TVFocusablePressable>
  );
});

function createStyles(theme: typeof Colors.dark) {
  const c = createTvPalette(theme);
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "transparent",
    },
    contentContainer: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.md,
      paddingBottom: Spacing["3xl"],
    },
    hero: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: Spacing.xl,
      marginBottom: Spacing.xl,
      overflow: "hidden",
    },
    heroCopy: {
      flex: 1,
      paddingRight: Spacing.lg,
    },
    heroBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: c.glassTint,
      borderWidth: 1,
      borderColor: c.accentBorder,
      marginBottom: Spacing.sm,
    },
    heroDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    heroBadgeText: {
      color: c.accent,
      fontSize: 10,
      letterSpacing: 1.2,
      fontWeight: "700",
    },
    heroTitle: {
      color: c.text,
      fontSize: 30,
      lineHeight: 36,
    },
    heroSubtitle: {
      color: c.text60,
      marginTop: 6,
    },
    heroOrb: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c.glassTintStrong,
      borderWidth: 1,
      borderColor: c.accentBorder,
      shadowColor: c.glassGlow,
      shadowOpacity: 0.7,
      shadowRadius: 26,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    },
    quickTilesRow: {
      flexDirection: "row",
      gap: Spacing.md,
      marginBottom: Spacing.xl,
    },
    quickTile: {
      flex: 1,
      backgroundColor: c.glassFill,
      padding: Spacing.md,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.glassBorder,
      overflow: "hidden",
    },
    quickTileFocused: {
      backgroundColor: c.glassFillStrong,
      borderColor: c.accentBorder,
      shadowColor: c.glassGlow,
      shadowOpacity: 0.45,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    },
    cardSheen: {
      position: "absolute",
      top: 0,
      left: 14,
      right: 14,
      height: 1,
      borderRadius: 1,
      opacity: 0.65,
    },
    tileIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: c.accentTint,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.sm,
    },
    tileTitle: {
      color: c.text,
      fontWeight: "700",
      fontSize: 16,
    },
    tileSubtitle: {
      color: c.text50,
      marginTop: 2,
    },
    sectionContainer: {
      marginBottom: Spacing.xl,
    },
    sectionHead: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: Spacing.md,
    },
    sectionBar: {
      width: 3,
      height: 18,
      borderRadius: 2,
      backgroundColor: c.accent,
    },
    sectionTitle: {
      color: c.text,
      fontSize: 18,
      fontWeight: "700",
    },
    channelRow: {
      flexDirection: "row",
      gap: Spacing.md,
    },
    channelCard: {
      width: 170,
      backgroundColor: c.glassFill,
      padding: Spacing.sm,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.glassBorder,
      overflow: "hidden",
    },
    channelCardFocused: {
      backgroundColor: c.glassFillStrong,
      borderColor: c.accentBorder,
      shadowColor: c.glassGlow,
      shadowOpacity: 0.45,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    },
    cardLogoBox: {
      width: "100%",
      height: 90,
      backgroundColor: c.glassFillStrong,
      borderWidth: 1,
      borderColor: c.glassBorder,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.xs,
      padding: 6,
    },
    cardLogo: {
      width: "100%",
      height: "100%",
    },
    cardChannelName: {
      color: c.text,
      fontWeight: "700",
    },
    cardCategory: {
      color: c.text50,
      marginTop: 2,
    },
    emptyText: {
      color: c.text45,
      paddingVertical: Spacing.sm,
    },
  });
}
