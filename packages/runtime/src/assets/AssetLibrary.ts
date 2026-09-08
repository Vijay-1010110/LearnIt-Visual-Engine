import { AssetModelDefinition, BUILT_IN_ASSET_MODELS } from './AssetModels';

/**
 * Open-closed Asset Library for LearnIt Visual Engine.
 * Provides pre-built, scalable STEM models and allows registration of custom models.
 */
export class AssetLibrary {
  private static models: Map<string, AssetModelDefinition> = new Map();
  private static initialized = false;

  public static initBuiltIns(): void {
    if (AssetLibrary.initialized) return;
    AssetLibrary.initialized = true;

    for (const def of BUILT_IN_ASSET_MODELS) {
      AssetLibrary.register(def);
    }
  }

  /**
   * Register an asset model definition.
   */
  public static register(def: AssetModelDefinition): void {
    const primaryKey = def.name.toLowerCase();
    AssetLibrary.models.set(primaryKey, def);

    if (def.aliases) {
      for (const alias of def.aliases) {
        AssetLibrary.models.set(alias.toLowerCase(), def);
      }
    }
  }

  /**
   * Get an asset model definition by name or alias.
   */
  public static get(name: string): AssetModelDefinition | undefined {
    if (!AssetLibrary.initialized) {
      AssetLibrary.initBuiltIns();
    }
    if (!name) return undefined;
    return AssetLibrary.models.get(name.toLowerCase());
  }

  /**
   * Check if an asset model exists by name or alias.
   */
  public static has(name: string): boolean {
    if (!AssetLibrary.initialized) {
      AssetLibrary.initBuiltIns();
    }
    if (!name) return false;
    return AssetLibrary.models.has(name.toLowerCase());
  }

  /**
   * List all unique primary registered model names.
   */
  public static list(): string[] {
    if (!AssetLibrary.initialized) {
      AssetLibrary.initBuiltIns();
    }
    const unique = new Set<string>();
    for (const def of AssetLibrary.models.values()) {
      unique.add(def.name);
    }
    return Array.from(unique);
  }

  /**
   * Reset or clear custom models (primarily for test isolation).
   */
  public static reset(): void {
    AssetLibrary.models.clear();
    AssetLibrary.initialized = false;
    AssetLibrary.initBuiltIns();
  }
}

// Auto-initialize built-in models
AssetLibrary.initBuiltIns();
