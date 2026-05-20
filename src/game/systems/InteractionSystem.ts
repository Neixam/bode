import { Battle } from '../core/data/systems/Battle';
import { Dialog } from '../core/data/systems/Dialog';
import type { NPCInteractionEvent } from '../core/IsoEngine';
import { DialogService } from '../core/service/data_service/systems/DialogService';
import { BattleService } from '../core/service/data_service/systems/BattleService';

export type InteractionKind = 'dialog' | 'battle';
export type InteractionContent = Dialog | Battle;

export interface ResolvedInteraction {
  kind: InteractionKind;
  content: InteractionContent;
  title: string;
  description: string;
}

interface InteractionSystemOptions {
  resolveInteraction?: (event: NPCInteractionEvent) => Promise<ResolvedInteraction[]>;
  onDialog?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
  onBattle?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
  onInteraction?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
}

/**
 * Routes raw npc contact events to gameplay interactions such as dialog or battle.
 */
export class InteractionSystem {
  private readonly resolveInteraction: (event: NPCInteractionEvent) => Promise<ResolvedInteraction[]>;
  private readonly onDialog?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
  private readonly onBattle?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
  private readonly onInteraction?: (interaction: ResolvedInteraction, event: NPCInteractionEvent) => void;
  private readonly dialogService: DialogService = new DialogService();
  private readonly battleService: BattleService = new BattleService();

  constructor(options: InteractionSystemOptions = {}) {
    this.resolveInteraction = options.resolveInteraction ?? this.defaultResolveInteraction.bind(this);
    this.onDialog = options.onDialog;
    this.onBattle = options.onBattle;
    this.onInteraction = options.onInteraction;
  }

  /**
   * Handles an npc interaction request emitted by the engine.
   */
  async handleNPCInteraction(event: NPCInteractionEvent): Promise<void> {
    const interactions = await this.resolveInteraction(event);

    interactions.forEach(interaction => {
      this.onInteraction?.(interaction, event);
    });

    interactions.forEach(interaction => {
      if (interaction.kind === 'dialog') {
        this.onDialog?.(interaction, event);
      } else if (interaction.kind === 'battle') {
        this.onBattle?.(interaction, event);
      }
    });
  }


  private async defaultResolveInteraction(event: NPCInteractionEvent): Promise<ResolvedInteraction[]> {
    const listOfInteractions: ResolvedInteraction[] = [];
    if (event.npcData.dialogId) {
      const dialog = await this.dialogService
        .findById(event.npcData.dialogId);

        dialog && listOfInteractions.push({
          kind: 'dialog',
          content: dialog,
          title: 'Rencontre',
          description: `${event.npcData.name} veut parler sur la tile (${event.npcTileX}, ${event.npcTileY}).`,
        });
    }
    if (event.npcData.battleId) {
      const battle = await this.battleService
        .findById(event.npcData.battleId);

        battle && listOfInteractions.push({
          kind: 'battle',
          content: battle,
          title: 'Affrontement',
          description: `Un combat commence sur la tile (${event.npcTileX}, ${event.npcTileY}) contre ${event.npcData.name}.`,
        });
    }
    if (event.npcData.storeId) {
      // TODO: implement store interactions
    }

    return listOfInteractions;
  }
}