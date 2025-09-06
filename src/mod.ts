import * as path from "path";
import { DependencyContainer } from "tsyringe";
import { ILogger } from "@spt/models/spt/utils/ILogger";
import { IPostDBLoadMod } from "@spt/models/external/IPostDBLoadMod";
import { DatabaseServer } from "@spt/servers/DatabaseServer";
import { IDatabaseTables } from "@spt/models/spt/server/IDatabaseTables";
import { LogTextColor } from "@spt/models/spt/logging/LogTextColor";
import { LogBackgroundColor } from "@spt/models/spt/logging/LogBackgroundColor";

class Mod implements IPostDBLoadMod {
    private modConfig: any;

    constructor() {
        try {
            const configPath = path.resolve(__dirname, "../config/config.json");
            this.modConfig = require(configPath);
            console.log(`[DEBUG] Config loaded`);
        } catch (error) {
            console.error(`[ERROR] Failed to load config: ${error.message}`);
            this.modConfig = {}; // Fallback to an empty object
        }
    }

    public postDBLoad(container: DependencyContainer): void {
        const logger = container.resolve<ILogger>("WinstonLogger");

        if (!this.modConfig.modEnabled) {
            if (this.modConfig.modDebug) {
                logger.logWithColor(
                    "[DEBUG] Trader LL Requirements loaded, but mod is disabled in the config.",
                    LogTextColor.BLUE,
                    LogBackgroundColor.YELLOW
                );
            } else {
                logger.logWithColor(
                    "Trader LL Requirements loaded, but mod is disabled in the config.",
                    LogTextColor.BLACK,
                    LogBackgroundColor.YELLOW
                );
            }
            return;
        }

        const databaseServer = container.resolve<DatabaseServer>("DatabaseServer");
        const tables: IDatabaseTables = databaseServer.getTables();

        const traders = [
            "54cb50c76803fa8b248b4571", // Prapor
            "54cb57776803fa99248b456e", // Therapist
            "58330581ace78e27b8b10cee", // Skier
            "5935c25fb3acc3127c3d8cd9", // Peacekeeper
            "5a7c2eca46aef81a7ca2145d", // Mechanic
            "5ac3b934156ae10c4430e83c", // Ragman
            "5c0647fdd443bc2504c2d371", // Jaeger
        ];

        for (const trader of traders) {

            const loyaltyLevels = tables.traders[trader].base.loyaltyLevels;
            const traderName = tables.traders[trader].base["nickname"];

            /*
            for (const req of this.modConfig.traders[traderName]) {
                logger.logWithColor(`[TraderLL] ${traderName} requirement: ${JSON.stringify(req)}`, LogTextColor.YELLOW);
            }
            */

            for (const [index, loyaltyLevel] of loyaltyLevels.entries()) {
                
                if (!this.modConfig.traders[traderName]) {
                    logger.logWithColor(
                        `[WARNING] No config found for trader '${traderName}', skipping...`,
                        LogTextColor.RED
                    );
                    continue;
                }

                const indexLL = this.modConfig.traders[traderName][index]
                for (const req in indexLL) {

                    if (indexLL[req] < 0) {
                        continue;
                    }

                    loyaltyLevel[req] = indexLL[req];
                    logger.logWithColor(
                        '[TraderLL] Set ' + traderName+ ' LL' + (index + 1) + ' ' + req + ' to ' + indexLL[req],
                        LogTextColor.GREEN
                    );
                }
                
                /*
                logger.logWithColor(
                    `[TraderLL] ${traderName} LL${index}: ${JSON.stringify(loyaltyLevel, null, 2)}`,
                    LogTextColor.YELLOW
                ); 
                */
            }
        }

        logger.logWithColor("[TraderLL] Traders LL Requirements loaded.", LogTextColor.GREEN);
    }
}

export const mod = new Mod();