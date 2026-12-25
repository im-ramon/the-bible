export type AssetTransferMethod = 'copy' | 'download';

export interface AssetTransferPlan {
    method: AssetTransferMethod;
    sourceUri: string;
}

const HTTP_SCHEME_REGEX = /^https?:\/\//i;
const LOCAL_SCHEME_REGEX = /^(file|content|asset):\/\//i;

/**
 * Determines whether a SQLite asset URI must be copied locally or downloaded over HTTP(S).
 * Android's `FileSystem.downloadAsync` rejects non-HTTP(S) schemes such as `file://`.
 */
export function getAssetTransferPlan(
    localUri: string | null | undefined,
    fallbackUri: string | null | undefined
): AssetTransferPlan {
    if (localUri) {
        if (LOCAL_SCHEME_REGEX.test(localUri)) {
            return { method: 'copy', sourceUri: localUri };
        }
        if (HTTP_SCHEME_REGEX.test(localUri)) {
            return { method: 'download', sourceUri: localUri };
        }
    }

    if (fallbackUri) {
        if (HTTP_SCHEME_REGEX.test(fallbackUri)) {
            return { method: 'download', sourceUri: fallbackUri };
        }
        if (LOCAL_SCHEME_REGEX.test(fallbackUri)) {
            return { method: 'copy', sourceUri: fallbackUri };
        }
    }

    throw new Error(
        `URI inválida para provisionamento do banco SQLite (localUri=${String(localUri)}, uri=${String(fallbackUri)})`
    );
}
