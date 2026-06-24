import { db } from './db';

interface FeatureFlag {
  flagName: string;
  isEnabled: boolean;
  enabledForUserIds: string[];
  rolloutPercentage: number;
}

const flagCache = new Map<string, { value: boolean; expires: number }>();
const CACHE_TTL = 60_000; // 1 minute cache

export async function isFeatureEnabled(
  flagName: string,
  userId?: string
): Promise<boolean> {
  const cacheKey = `${flagName}:${userId ?? 'global'}`;
  const cached = flagCache.get(cacheKey);

  if (cached && Date.now() < cached.expires) {
    return cached.value;
  }

  try {
    const flag = await (db as any).featureFlag.findUnique({
      where: { flagName }
    });

    if (!flag) return false;

    const { isEnabled, enabledForUserIds, rolloutPercentage } = flag;
    const userIds = Array.isArray(enabledForUserIds) ? enabledForUserIds as string[] : [];

    let result = false;

    if (!isEnabled) {
      result = false;
    } else if (userId && userIds.includes(userId)) {
      result = true; // Specifically enabled for this user
    } else if (rolloutPercentage === 100) {
      result = true; // Fully rolled out
    } else if (userId && rolloutPercentage > 0) {
      // Deterministic percentage rollout based on user ID hash/last digits
      // Simple numeric extraction from cuid or similar
      const lastDigits = parseInt(userId.replace(/\D/g, '').slice(-2)) || 0;
      result = lastDigits < rolloutPercentage;
    } else {
      result = isEnabled;
    }

    flagCache.set(cacheKey, { value: result, expires: Date.now() + CACHE_TTL });
    return result;
  } catch (error) {
    console.error("Error checking feature flag:", error);
    return false;
  }
}
