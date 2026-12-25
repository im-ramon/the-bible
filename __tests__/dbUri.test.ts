import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAssetTransferPlan } from '../utils/dbUri.ts';

describe('getAssetTransferPlan', () => {
    it('uses copy for local file:// URIs returned by expo-asset', () => {
        const plan = getAssetTransferPlan(
            'file:///data/user/0/host.exp.exponent/cache/ExponentAsset-abc.sqlite',
            'http://192.168.0.10:8081/assets/ACF.sqlite'
        );
        assert.deepEqual(plan, {
            method: 'copy',
            sourceUri: 'file:///data/user/0/host.exp.exponent/cache/ExponentAsset-abc.sqlite',
        });
    });

    it('uses copy when fallback uri is already a local file:// URI', () => {
        const plan = getAssetTransferPlan(null, 'file:///android_asset/ACF.sqlite');
        assert.deepEqual(plan, {
            method: 'copy',
            sourceUri: 'file:///android_asset/ACF.sqlite',
        });
    });

    it('uses copy for content:// and asset:// local URIs', () => {
        assert.equal(getAssetTransferPlan('content://media/external/ACF.sqlite', null).method, 'copy');
        assert.equal(getAssetTransferPlan('asset:///sqlite/ACF.sqlite', null).method, 'copy');
    });

    it('uses download only for http:// or https:// URIs', () => {
        assert.deepEqual(
            getAssetTransferPlan(null, 'http://192.168.0.10:8081/assets/sqlite/ACF.sqlite'),
            {
                method: 'download',
                sourceUri: 'http://192.168.0.10:8081/assets/sqlite/ACF.sqlite',
            }
        );
        assert.deepEqual(
            getAssetTransferPlan('https://example.com/ACF.sqlite', null),
            {
                method: 'download',
                sourceUri: 'https://example.com/ACF.sqlite',
            }
        );
    });

    it('throws a descriptive error when no valid URI is available', () => {
        assert.throws(() => getAssetTransferPlan(null, null));
        assert.throws(() => getAssetTransferPlan('ftp://invalid/ACF.sqlite', undefined));
    });
});
