(function () {
    "use strict";

    const COUNTED_RESOURCES = ["wood", "brick", "sheep", "wheat", "ore"];
    const CHIT_VALUES = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12];
    const HIGH_PROBABILITY_CHITS = new Set([6, 8]);
    const MAX_SHUFFLE_ATTEMPTS = 2500;
    const MAX_CHIT_PLACEMENT_ATTEMPTS = 90;
    const GENERATION_TIME_LIMIT_MS = 1200;
    const DEFAULT_CLUSTER_LIMIT = 1;
    const DEFAULT_ALLOW_ADJACENT_HIGH_PROBABILITY = true;
    const highProbabilityCapacityByMode = {};

    const probabilityDots = {
        2: ".",
        3: "..",
        4: "...",
        5: "....",
        6: ".....",
        8: ".....",
        9: "....",
        10: "...",
        11: "..",
        12: "."
    };

    const boardConfigs = {
        normal: {
            tileCount: 19,
            tileSize: 17.5,
            tilesPerRow: [3, 4, 5, 4, 3],
            className: "normal",
            borderClassName: "normalBorderCommon border-normal",
            hexPointUp: false,
            cellStep(size) {
                return 0.99 * 0.866 * size;
            },
            rowStep(size) {
                return 0.73 * size;
            },
            resources: [
                "ore", "ore", "ore",
                "brick", "brick", "brick",
                "sheep", "sheep", "sheep", "sheep",
                "wood", "wood", "wood", "wood",
                "wheat", "wheat", "wheat", "wheat"
            ],
            chits: [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12],
            adjacency: {
                0: [1, 3, 4],
                1: [0, 2, 4, 5],
                2: [1, 5, 6],
                3: [0, 4, 7, 8],
                4: [0, 1, 3, 5, 8, 9],
                5: [1, 2, 4, 6, 9, 10],
                6: [2, 5, 10, 11],
                7: [3, 8, 12],
                8: [3, 4, 7, 9, 12, 13],
                9: [4, 5, 8, 10, 13, 14],
                10: [5, 6, 9, 11, 14, 15],
                11: [6, 10, 15],
                12: [7, 8, 13, 16],
                13: [8, 9, 12, 14, 16, 17],
                14: [9, 10, 13, 15, 17, 18],
                15: [10, 11, 14, 18],
                16: [12, 13, 17],
                17: [13, 14, 16, 18],
                18: [14, 15, 17]
            }
        },
        expanded: {
            tileCount: 30,
            tileSize: 16,
            tilesPerRow: [1, 2, 3, 4, 3, 4, 3, 4, 3, 2, 1],
            className: "expanded",
            borderClassName: "expandedBorderCommon border-expanded",
            hexPointUp: false,
            cellStep(size) {
                return 1.51 * size * 0.99;
            },
            rowStep(size) {
                return (0.866 * size) / 1.99;
            },
            resources: [
                "ore", "ore", "ore", "ore", "ore",
                "brick", "brick", "brick", "brick", "brick",
                "sheep", "sheep", "sheep", "sheep", "sheep", "sheep",
                "wood", "wood", "wood", "wood", "wood", "wood",
                "wheat", "wheat", "wheat", "wheat", "wheat", "wheat"
            ],
            chits: [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12],
            adjacency: {
                0: [1, 2, 4],
                1: [3, 4, 7],
                2: [4, 5, 8],
                3: [6, 7, 10],
                4: [7, 8, 11],
                5: [8, 9, 12],
                6: [3, 10, 13],
                7: [1, 3, 4, 10, 11, 14],
                8: [2, 4, 5, 11, 12, 15],
                9: [5, 12, 16],
                10: [3, 6, 7, 13, 14, 17],
                11: [4, 7, 8, 14, 15, 18],
                12: [5, 8, 9, 15, 16, 19],
                13: [6, 10, 17, 20],
                14: [7, 10, 11, 17, 18, 21],
                15: [8, 11, 12, 18, 19, 22],
                16: [9, 12, 19, 23],
                17: [10, 13, 14, 20, 21, 24],
                18: [11, 14, 15, 21, 22, 25],
                19: [12, 15, 16, 22, 23, 26],
                20: [13, 17, 24],
                21: [14, 17, 18, 24, 25, 27],
                22: [15, 18, 19, 25, 26, 28],
                23: [16, 19, 26],
                24: [17, 20, 21, 27],
                25: [18, 21, 22, 27, 28, 29],
                26: [19, 22, 23, 28],
                27: [21, 24, 25, 29],
                28: [22, 25, 26, 29],
                29: [25, 27, 28]
            }
        },
        super_expanded: {
            tileCount: 37,
            tileSize: 16,
            tilesPerRow: [4, 5, 6, 7, 6, 5, 4],
            className: "super_expanded",
            borderClassName: "superExpandedBorderCommon border-expanded",
            hexPointUp: true,
            cellStep(size) {
                return 0.99 * 0.866 * size;
            },
            rowStep(size) {
                return 0.73 * size;
            },
            resources: [
                "sheep", "wheat", "wood", "brick", "ore",
                "brick", "ore", "ore", "ore", "ore", "ore", "ore",
                "brick", "brick", "brick", "brick", "brick",
                "sheep", "sheep", "sheep", "sheep", "sheep", "sheep",
                "wood", "wood", "wood", "wood", "wood", "wood",
                "wheat", "wheat", "wheat", "wheat", "wheat", "wheat"
            ],
            chits: [2, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 12],
            adjacency: {
                0: [1, 2, 4],
                1: [0, 3, 4, 7],
                2: [0, 4, 5, 8],
                3: [1, 6, 7, 10],
                4: [0, 1, 2, 7, 8, 11],
                5: [2, 8, 9, 12],
                6: [3, 10, 13],
                7: [1, 3, 4, 10, 11, 14],
                8: [2, 4, 5, 11, 12, 15],
                9: [5, 12, 16],
                10: [3, 6, 7, 13, 14, 17],
                11: [4, 7, 8, 14, 15, 18],
                12: [5, 8, 9, 15, 16, 19],
                13: [6, 10, 17, 20],
                14: [7, 10, 11, 17, 18, 21],
                15: [8, 11, 12, 18, 19, 22],
                16: [9, 12, 19, 23],
                17: [10, 13, 14, 20, 21, 24],
                18: [11, 14, 15, 21, 22, 25],
                19: [12, 15, 16, 22, 23, 26],
                20: [13, 17, 24, 27],
                21: [14, 17, 18, 24, 25, 28],
                22: [15, 18, 19, 25, 26, 29],
                23: [16, 19, 26, 30],
                24: [17, 20, 21, 27, 28, 31],
                25: [18, 21, 22, 28, 29, 32],
                26: [19, 22, 23, 29, 30, 33],
                27: [20, 24, 31],
                28: [21, 24, 25, 31, 32, 34],
                29: [22, 25, 26, 32, 33, 35],
                30: [23, 26, 33],
                31: [24, 27, 28, 34],
                32: [25, 28, 29, 34, 35, 36],
                33: [26, 29, 30, 35],
                34: [28, 31, 32, 36],
                35: [29, 32, 33, 36],
                36: [32, 34, 35]
            }
        }
    };

    const state = {
        mode: readMode(),
        settingsByMode: Object.fromEntries(
            Object.keys(boardConfigs).map((mode) => [mode, createDefaultBoardSettings()])
        ),
        boardByMode: Object.fromEntries(
            Object.entries(boardConfigs).map(([mode, config]) => [
                mode,
                {
                    resources: config.resources.slice(),
                    chits: config.chits.slice()
                }
            ])
        )
    };

    function createDefaultBoardSettings() {
        return {
            allowAdjacentHighProbability: DEFAULT_ALLOW_ADJACENT_HIGH_PROBABILITY,
            maxAdjacentSameChits: 0,
            maxAdjacentSameResources: Object.fromEntries(
                COUNTED_RESOURCES.map((resource) => [resource, DEFAULT_CLUSTER_LIMIT])
            )
        };
    }

    function currentSettings() {
        if (!state.settingsByMode[state.mode]) {
            state.settingsByMode[state.mode] = createDefaultBoardSettings();
        }

        return state.settingsByMode[state.mode];
    }

    function readMode() {
        const selectedMap = document.getElementById("selected-map");
        return selectedMap && boardConfigs[selectedMap.value] ? selectedMap.value : "normal";
    }

    function writeMode(mode) {
        const selectedMap = document.getElementById("selected-map");
        if (selectedMap) {
            selectedMap.value = mode;
            selectedMap.setAttribute("value", mode);
        }
    }

    function currentConfig() {
        return boardConfigs[state.mode] || boardConfigs.normal;
    }

    function randomize(items) {
        const shuffled = items.slice();
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
        }
        return shuffled;
    }

    function getNumberInputValue(id) {
        const element = document.getElementById(id);
        return element ? parseIntegerValue(element.value) : 0;
    }

    function setNumberInputValue(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.value = value;
        }
    }

    function parseIntegerValue(value) {
        const parsed = Number(value);
        return Number.isInteger(parsed) ? parsed : 0;
    }

    function clampInteger(value, min, max) {
        const parsed = parseIntegerValue(value);
        return Math.min(Math.max(parsed, min), max);
    }

    function countItems(items, value) {
        return items.filter((item) => item === value).length;
    }

    function countHighProbabilityChits(chits) {
        return chits.filter((chit) => HIGH_PROBABILITY_CHITS.has(chit)).length;
    }

    function getHighProbabilityCapacity(mode = state.mode) {
        if (highProbabilityCapacityByMode[mode] !== undefined) {
            return highProbabilityCapacityByMode[mode];
        }

        const config = boardConfigs[mode] || currentConfig();
        const adjacency = getAdjacency(config);
        let best = 0;

        function search(vertices, count) {
            if (count + vertices.length <= best) {
                return;
            }

            if (vertices.length === 0) {
                best = Math.max(best, count);
                return;
            }

            const tileIndex = vertices[0];
            const remaining = vertices.slice(1);
            search(remaining, count);

            const blockedTiles = new Set([tileIndex, ...(adjacency[tileIndex] || [])]);
            search(remaining.filter((candidate) => !blockedTiles.has(candidate)), count + 1);
        }

        search(Array.from({ length: config.tileCount }, (_, index) => index), 0);
        highProbabilityCapacityByMode[mode] = best;
        return best;
    }

    function repeatValue(value, count) {
        return Array.from({ length: count }, () => value);
    }

    function getRowStartIndexes(config) {
        let nextStart = 0;
        return config.tilesPerRow.map((tileCount) => {
            const rowStart = nextStart;
            nextStart += tileCount;
            return rowStart;
        });
    }

    function buildStaggeredRowAdjacency(config) {
        const rowStarts = getRowStartIndexes(config);
        const adjacency = {};

        config.tilesPerRow.forEach((tileCount, rowIndex) => {
            for (let columnIndex = 0; columnIndex < tileCount; columnIndex += 1) {
                const tileIndex = rowStarts[rowIndex] + columnIndex;
                const neighbors = new Set();

                if (columnIndex > 0) {
                    neighbors.add(tileIndex - 1);
                }
                if (columnIndex < tileCount - 1) {
                    neighbors.add(tileIndex + 1);
                }

                [-1, 1].forEach((rowOffset) => {
                    const neighborRowIndex = rowIndex + rowOffset;
                    const neighborRowTileCount = config.tilesPerRow[neighborRowIndex];

                    if (!neighborRowTileCount) {
                        return;
                    }

                    const neighborRowStart = rowStarts[neighborRowIndex];
                    const neighborColumns = neighborRowTileCount > tileCount
                        ? [columnIndex, columnIndex + 1]
                        : [columnIndex - 1, columnIndex];

                    neighborColumns.forEach((neighborColumnIndex) => {
                        if (neighborColumnIndex >= 0 && neighborColumnIndex < neighborRowTileCount) {
                            neighbors.add(neighborRowStart + neighborColumnIndex);
                        }
                    });
                });

                adjacency[tileIndex] = Array.from(neighbors).sort((first, second) => first - second);
            }
        });

        return adjacency;
    }

    function getAdjacency(config = currentConfig()) {
        if (config.className === "normal" || config.className === "super_expanded") {
            return buildStaggeredRowAdjacency(config);
        }

        return config.adjacency;
    }

    function getOffsets(config) {
        const size = config.tileSize;
        const centerRow = Math.floor(config.tilesPerRow.length / 2);
        const cellStep = config.cellStep(size);
        const rowStep = config.rowStep(size);
        const offsets = [];

        config.tilesPerRow.forEach((tileCount, rowIndex) => {
            const rowLevel = rowIndex - centerRow;
            const yCoordinate = 50 + rowLevel * rowStep;
            const rowShift = (rowIndex % 2) * cellStep / 2;
            const xEvenShift = config.hexPointUp ? (cellStep / 2) - rowShift : rowShift;
            const xFirstCellShift = Math.floor(tileCount / 2) * cellStep;

            for (let tileIndex = 0; tileIndex < tileCount; tileIndex += 1) {
                const xCoordinate = 50 - xFirstCellShift + xEvenShift + tileIndex * cellStep;
                offsets.push(`left:${xCoordinate}%;top:${yCoordinate}%`);
            }
        });

        return offsets;
    }

    function buildTiles() {
        const board = document.getElementById("board");
        const config = currentConfig();

        if (!board) {
            return;
        }

        const tiles = getOffsets(config).map((offset, index) => (
            `<div class="hex-${config.className} hex-base" style="${offset}" id="tile-${index}">
                <div class="circle-${config.className} circle-base font-size-wrap" id="circle-${index}"></div>
            </div>`
        ));

        board.innerHTML = [
            `<div class="${config.borderClassName}"></div>`,
            ...tiles
        ].join("");
    }

    function getResourceCountsFromInputs() {
        return {
            wood: getNumberInputValue("num_wood"),
            brick: getNumberInputValue("num_brick"),
            sheep: getNumberInputValue("num_sheep"),
            wheat: getNumberInputValue("num_wheat"),
            ore: getNumberInputValue("num_ore"),
            desert: getNumberInputValue("num_desert")
        };
    }

    function buildResourcesFromCounts(counts) {
        return COUNTED_RESOURCES.flatMap((resource) => repeatValue(resource, counts[resource] || 0));
    }

    function buildChitsFromInputs() {
        return CHIT_VALUES.flatMap((chit) => repeatValue(chit, getNumberInputValue(`num_${chit}`)));
    }

    function getDesertCount(mode = state.mode) {
        const config = boardConfigs[mode];
        const boardState = state.boardByMode[mode];
        return Math.max(config.tileCount - boardState.resources.length, 0);
    }

    function createResourceLayout() {
        const config = currentConfig();
        const boardState = state.boardByMode[state.mode];
        const desertCount = getDesertCount();
        return randomize([
            ...boardState.resources,
            ...repeatValue("desert", desertCount)
        ]).slice(0, config.tileCount);
    }

    function buildTilesFromLayout(resources, chitByTile) {
        return resources.map((resource, index) => {
            const chit = resource === "desert" ? "" : chitByTile[index];
            return {
                resource,
                chit,
                probability: probabilityDots[chit] || ""
            };
        });
    }

    function countMatchingNeighbors(tiles, index, getter) {
        const adjacency = getAdjacency();
        const value = getter(tiles[index]);

        return (adjacency[index] || []).filter((neighborIndex) => {
            const neighbor = tiles[neighborIndex];
            return neighbor && getter(neighbor) === value;
        }).length;
    }

    function countHighProbabilityAdjacencyViolations(tiles) {
        const adjacency = getAdjacency();
        let violations = 0;

        tiles.forEach((tile, index) => {
            if (!HIGH_PROBABILITY_CHITS.has(tile.chit)) {
                return;
            }

            (adjacency[index] || []).forEach((neighborIndex) => {
                const neighbor = tiles[neighborIndex];
                if (neighbor && neighborIndex > index && HIGH_PROBABILITY_CHITS.has(neighbor.chit)) {
                    violations += 1;
                }
            });
        });

        return violations;
    }

    function countResourceClusterViolations(tiles) {
        return tiles.reduce((sum, tile, index) => {
            if (tile.resource === "desert") {
                return sum;
            }

            const limit = currentSettings().maxAdjacentSameResources[tile.resource] ?? DEFAULT_CLUSTER_LIMIT;
            const matchingNeighbors = countMatchingNeighbors(tiles, index, (candidate) => candidate.resource);
            return sum + Math.max(matchingNeighbors - limit, 0);
        }, 0);
    }

    function countChitClusterViolations(tiles) {
        return tiles.reduce((sum, tile, index) => {
            if (!tile.chit) {
                return sum;
            }

            const matchingNeighbors = countMatchingNeighbors(tiles, index, (candidate) => candidate.chit);
            return sum + Math.max(matchingNeighbors - currentSettings().maxAdjacentSameChits, 0);
        }, 0);
    }

    function scoreTiles(tiles) {
        const highProbabilityViolations = currentSettings().allowAdjacentHighProbability
            ? 0
            : countHighProbabilityAdjacencyViolations(tiles);
        const resourceClusterViolations = countResourceClusterViolations(tiles);
        const chitClusterViolations = countChitClusterViolations(tiles);

        return {
            highProbabilityViolations,
            resourceClusterViolations,
            chitClusterViolations,
            total: (highProbabilityViolations * 100000)
                + (resourceClusterViolations * 100)
                + chitClusterViolations
        };
    }

    function getChitPlacementOrder(chits) {
        return randomize(chits).sort((a, b) => {
            const aPriority = HIGH_PROBABILITY_CHITS.has(a) ? 1 : 0;
            const bPriority = HIGH_PROBABILITY_CHITS.has(b) ? 1 : 0;
            return bPriority - aPriority;
        });
    }

    function createGenerationContext() {
        return {
            deadline: performance.now() + GENERATION_TIME_LIMIT_MS,
            timedOut: false
        };
    }

    function hasGenerationTimedOut(context) {
        if (!context) {
            return false;
        }

        if (context.timedOut || performance.now() > context.deadline) {
            context.timedOut = true;
            return true;
        }

        return false;
    }

    function findNonAdjacentTiles(tileIndexes, count, context) {
        const adjacency = getAdjacency();
        const candidates = randomize(tileIndexes);

        function search(startIndex, selectedTiles, blockedTiles) {
            if (hasGenerationTimedOut(context)) {
                return null;
            }

            if (selectedTiles.length === count) {
                return selectedTiles;
            }

            if (selectedTiles.length + (candidates.length - startIndex) < count) {
                return null;
            }

            for (let index = startIndex; index < candidates.length; index += 1) {
                const tileIndex = candidates[index];

                if (blockedTiles.has(tileIndex)) {
                    continue;
                }

                const nextBlockedTiles = new Set(blockedTiles);
                nextBlockedTiles.add(tileIndex);
                (adjacency[tileIndex] || []).forEach((neighborIndex) => nextBlockedTiles.add(neighborIndex));

                const result = search(
                    index + 1,
                    [...selectedTiles, tileIndex],
                    nextBlockedTiles
                );

                if (result) {
                    return result;
                }
            }

            return null;
        }

        return search(0, [], new Set());
    }

    function canPlaceChit(chitByTile, tileIndex, chit, enforceChitClusters) {
        const adjacency = getAdjacency();
        const neighbors = adjacency[tileIndex] || [];

        if (!currentSettings().allowAdjacentHighProbability && HIGH_PROBABILITY_CHITS.has(chit)) {
            const hasHighProbabilityNeighbor = neighbors.some((neighborIndex) => (
                HIGH_PROBABILITY_CHITS.has(chitByTile[neighborIndex])
            ));

            if (hasHighProbabilityNeighbor) {
                return false;
            }
        }

        if (!enforceChitClusters) {
            return true;
        }

        const matchingNeighbors = neighbors.filter((neighborIndex) => chitByTile[neighborIndex] === chit);
        if (matchingNeighbors.length > currentSettings().maxAdjacentSameChits) {
            return false;
        }

        return matchingNeighbors.every((neighborIndex) => {
            const neighborMatchingCount = (adjacency[neighborIndex] || [])
                .filter((nextNeighborIndex) => chitByTile[nextNeighborIndex] === chit || nextNeighborIndex === tileIndex)
                .length;
            return neighborMatchingCount <= currentSettings().maxAdjacentSameChits;
        });
    }

    function placeChits(resources, enforceChitClusters = true, context) {
        const boardState = state.boardByMode[state.mode];
        const availableTiles = resources
            .map((resource, index) => resource === "desert" ? null : index)
            .filter((index) => index !== null);

        for (let attempt = 0; attempt < MAX_CHIT_PLACEMENT_ATTEMPTS; attempt += 1) {
            if (hasGenerationTimedOut(context)) {
                return null;
            }

            const chitByTile = {};
            let chits = getChitPlacementOrder(boardState.chits);

            if (!currentSettings().allowAdjacentHighProbability) {
                const highProbabilityChits = randomize(chits.filter((chit) => HIGH_PROBABILITY_CHITS.has(chit)));
                const highProbabilityTiles = findNonAdjacentTiles(availableTiles, highProbabilityChits.length, context);

                if (!highProbabilityTiles) {
                    continue;
                }

                highProbabilityTiles.forEach((tileIndex, index) => {
                    chitByTile[tileIndex] = highProbabilityChits[index];
                });

                chits = chits.filter((chit) => !HIGH_PROBABILITY_CHITS.has(chit));
            }

            function placeNext(chitIndex) {
                if (hasGenerationTimedOut(context)) {
                    return false;
                }

                if (chitIndex >= chits.length) {
                    return true;
                }

                const chit = chits[chitIndex];
                const candidates = randomize(availableTiles.filter((tileIndex) => chitByTile[tileIndex] === undefined));

                return candidates.some((tileIndex) => {
                    if (!canPlaceChit(chitByTile, tileIndex, chit, enforceChitClusters)) {
                        return false;
                    }

                    chitByTile[tileIndex] = chit;
                    if (placeNext(chitIndex + 1)) {
                        return true;
                    }
                    delete chitByTile[tileIndex];
                    return false;
                });
            }

            if (placeNext(0)) {
                return chitByTile;
            }
        }

        return null;
    }

    function generateTileBag() {
        const context = createGenerationContext();
        let bestTiles = null;
        let bestScore = null;
        let bestResources = null;

        for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt += 1) {
            if (hasGenerationTimedOut(context)) {
                break;
            }

            const resources = createResourceLayout();
            const resourceTiles = resources.map((resource) => ({ resource, chit: "", probability: "" }));

            if (countResourceClusterViolations(resourceTiles) > 0) {
                const score = scoreTiles(resourceTiles);
                if (!bestScore || score.total < bestScore.total) {
                    bestResources = resources;
                    bestScore = score;
                }
                continue;
            }

            const chitByTile = placeChits(resources, true, context);
            if (!chitByTile) {
                if (!bestResources) {
                    bestResources = resources;
                }
                continue;
            }

            const tiles = buildTilesFromLayout(resources, chitByTile);
            const score = scoreTiles(tiles);

            if (!bestScore || score.total < bestScore.total) {
                bestTiles = tiles;
                bestResources = resources;
                bestScore = score;
            }

            if (score.total === 0) {
                return {
                    tiles,
                    relaxed: false,
                    timedOut: context.timedOut
                };
            }
        }

        if (bestTiles) {
            return {
                tiles: bestTiles,
                relaxed: bestScore && bestScore.total > 0,
                timedOut: context.timedOut
            };
        }

        const resources = bestResources || createResourceLayout();
        const chitByTile = placeChits(resources, false, context);

        if (!chitByTile) {
            return {
                tiles: null,
                relaxed: false,
                timedOut: context.timedOut
            };
        }

        return {
            tiles: buildTilesFromLayout(resources, chitByTile),
            relaxed: true,
            timedOut: context.timedOut
        };
    }

    function updateTile(tileData, index) {
        const tile = document.getElementById(`tile-${index}`);
        const circle = document.getElementById(`circle-${index}`);
        const config = currentConfig();

        if (!tile || !circle) {
            return;
        }

        tile.className = `hex-${config.className} hex-base ${tileData.resource}`;
        tile.setAttribute("alt", tileData.resource);
        tile.classList.toggle("high-prob", tileData.chit === 6);
        tile.classList.toggle("high-prob-special", tileData.chit === 8);

        circle.className = `circle-${config.className} circle-base font-size-wrap`;

        if (tileData.resource === "desert") {
            circle.classList.add("desert-chit");
            circle.innerHTML = `<div class="tile-chit-${config.className} chit-number-base"></div>`;
            return;
        }

        const highProbabilityClass = tileData.chit === 8
            ? " high-prob-special"
            : tileData.chit === 6
                ? " high-prob"
                : "";
        circle.innerHTML = `
            <div class="tile-chit-${config.className} chit-number-base${highProbabilityClass}">${tileData.chit}</div>
            <div class="prob-dots-base small-font-size-wrap${highProbabilityClass}">${tileData.probability}</div>
        `;
    }

    function showGenerationWarning(message) {
        const warning = document.getElementById("generation-warning");

        if (!warning) {
            return;
        }

        window.clearTimeout(warning.hideTimer);
        warning.textContent = message;
        warning.setAttribute("aria-hidden", "false");
        warning.classList.remove("generation-warning-flash");
        void warning.offsetWidth;
        warning.classList.add("generation-warning-visible");
        warning.classList.add("generation-warning-flash");
        warning.hideTimer = window.setTimeout(() => {
            hideGenerationWarning();
        }, 3200);
    }

    function hideGenerationWarning() {
        const warning = document.getElementById("generation-warning");

        if (!warning) {
            return;
        }

        window.clearTimeout(warning.hideTimer);
        warning.classList.remove("generation-warning-visible");
        warning.classList.remove("generation-warning-flash");
        warning.setAttribute("aria-hidden", "true");
    }

    function fillTiles(options = {}) {
        const showWarnings = options.showWarnings ?? false;
        const result = generateTileBag();

        if (!result.tiles) {
            if (showWarnings) {
                showGenerationWarning("Could not generate a board with these settings. Try again or loosen the fairness rules.");
            }
            return false;
        }

        result.tiles.forEach(updateTile);

        if (showWarnings && result.relaxed) {
            showGenerationWarning("Generated the closest board possible. Some fairness rules could not be fully satisfied.");
        } else if (showWarnings) {
            hideGenerationWarning();
        }

        return true;
    }

    function validateCustomSettings(resources, chits, allowAdjacentHighProbability) {
        const config = currentConfig();
        const totalResources = Object.values(resources).reduce((sum, count) => sum + count, 0);
        const totalChits = chits.length;
        const expectedChits = config.tileCount - resources.desert;

        if (Object.values(resources).some((count) => count < 0)) {
            showGenerationWarning("Resource counts cannot be negative.");
            return false;
        }

        if (Object.values(resources).some((count) => !Number.isInteger(count))) {
            showGenerationWarning("Resource counts must be whole numbers.");
            return false;
        }

        if (chits.some((chit) => !Number.isInteger(chit))) {
            showGenerationWarning("Chit counts must be whole numbers.");
            return false;
        }

        if (totalResources !== config.tileCount) {
            showGenerationWarning(`Total resource tiles must be ${config.tileCount}. You have ${totalResources}.`);
            return false;
        }

        if (totalChits !== expectedChits) {
            showGenerationWarning(`Total number chits must be ${expectedChits}. You have ${totalChits}.`);
            return false;
        }

        if (!allowAdjacentHighProbability) {
            const highProbabilityCount = countHighProbabilityChits(chits);
            const highProbabilityCapacity = getHighProbabilityCapacity();

            if (highProbabilityCount > highProbabilityCapacity) {
                showGenerationWarning(`6 & 8 cannot be separated on this board with ${highProbabilityCount} high-probability chits. Use ${highProbabilityCapacity} or fewer, or allow 6 & 8 to touch.`);
                return false;
            }
        }

        return true;
    }

    function canDisableAdjacentHighProbability(chits = state.boardByMode[state.mode].chits) {
        const highProbabilityCount = countHighProbabilityChits(chits);
        return highProbabilityCount <= getHighProbabilityCapacity();
    }

    function saveCustomSettings() {
        const resources = getResourceCountsFromInputs();
        const chits = buildChitsFromInputs();
        const nextSettings = getSettingsFromInputs();

        if (!validateCustomSettings(resources, chits, nextSettings.allowAdjacentHighProbability)) {
            return;
        }

        state.boardByMode[state.mode] = {
            resources: buildResourcesFromCounts(resources),
            chits
        };
        state.settingsByMode[state.mode] = nextSettings;

        const modalElement = document.getElementById("combinedModal");
        const modal = modalElement && window.bootstrap
            ? window.bootstrap.Modal.getOrCreateInstance(modalElement)
            : null;

        if (modal) {
            modal.hide();
        }

    }

    function resetCurrentBoardSettings() {
        const config = currentConfig();
        state.boardByMode[state.mode] = {
            resources: config.resources.slice(),
            chits: config.chits.slice()
        };
        state.settingsByMode[state.mode] = createDefaultBoardSettings();
        populateSettingsModal();
    }

    function populateSettingsModal() {
        const boardState = state.boardByMode[state.mode];
        const config = currentConfig();

        COUNTED_RESOURCES.forEach((resource) => {
            setNumberInputValue(`num_${resource}`, countItems(boardState.resources, resource));
            setNumberInputValue(`cluster_${resource}`, currentSettings().maxAdjacentSameResources[resource]);
        });
        setNumberInputValue("num_desert", getDesertCount());
        setNumberInputValue("cluster_chits", currentSettings().maxAdjacentSameChits);

        CHIT_VALUES.forEach((chit) => {
            setNumberInputValue(`num_${chit}`, countItems(boardState.chits, chit));
        });

        const adjacentInput = document.getElementById("adjacent_6_8_input");
        if (adjacentInput) {
            adjacentInput.checked = currentSettings().allowAdjacentHighProbability;
        }

        document.querySelectorAll("[data-resource-total]").forEach((element) => {
            element.textContent = String(config.tileCount);
        });
        updateSettingsTotals();
    }

    function syncModeFromDom() {
        const nextMode = readMode();
        if (nextMode !== state.mode) {
            state.mode = nextMode;
            buildTiles();
        }
    }

    function updateModeControls() {
        const boardTypeSelect = document.getElementById("board-type-select");
        if (boardTypeSelect) {
            boardTypeSelect.value = state.mode;
        }

        document.querySelectorAll("[data-map-mode]").forEach((button) => {
            const isActive = button.dataset.mapMode === state.mode;
            button.classList.toggle("btn-primary", isActive);
            button.classList.toggle("btn-outline-primary", !isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
    }

    function switchBoardMode(mode) {
        if (!boardConfigs[mode]) {
            return;
        }

        state.mode = mode;
        writeMode(mode);
        buildTiles();
        updateModeControls();
        populateSettingsModal();
        fillTiles();
    }

    function generateBoard(event) {
        if (event && typeof event.preventDefault === "function") {
            event.preventDefault();
        }

        syncModeFromDom();
        fillTiles({ showWarnings: true });
    }

    function toggleSetting(settingName) {
        if (settingName === "6_8") {
            const input = document.getElementById("adjacent_6_8_input");

            if (input && !input.checked) {
                const chits = buildChitsFromInputs();
                const highProbabilityCount = countHighProbabilityChits(chits);
                const highProbabilityCapacity = getHighProbabilityCapacity();

                if (!canDisableAdjacentHighProbability(chits)) {
                    input.checked = true;
                    showGenerationWarning(`6 & 8 cannot be separated on this board with ${highProbabilityCount} high-probability chits. Use ${highProbabilityCapacity} or fewer, or keep 6 & 8 Can Touch enabled.`);
                }
            }
        }
    }

    function getSettingsFromInputs() {
        return {
            allowAdjacentHighProbability: document.getElementById("adjacent_6_8_input")?.checked ?? true,
            maxAdjacentSameChits: clampInteger(getNumberInputValue("cluster_chits"), 0, 6),
            maxAdjacentSameResources: Object.fromEntries(
                COUNTED_RESOURCES.map((resource) => [
                    resource,
                    clampInteger(getNumberInputValue(`cluster_${resource}`), 0, 6)
                ])
            )
        };
    }

    function getSettingsTotals() {
        const resources = getResourceCountsFromInputs();
        const totalResources = Object.values(resources).reduce((sum, count) => sum + count, 0);
        const expectedChits = currentConfig().tileCount - resources.desert;
        const totalChits = buildChitsFromInputs().length;

        return {
            totalResources,
            expectedResources: currentConfig().tileCount,
            totalChits,
            expectedChits
        };
    }

    function updateTotalElement(id, value, expected) {
        const element = document.getElementById(id);
        if (!element) {
            return;
        }

        element.textContent = `${value} / ${expected}`;
        element.classList.toggle("settings-total-valid", value === expected);
        element.classList.toggle("settings-total-invalid", value !== expected);
    }

    function updateSettingsTotals() {
        const totals = getSettingsTotals();
        updateTotalElement("resource_total", totals.totalResources, totals.expectedResources);
        updateTotalElement("chit_total", totals.totalChits, totals.expectedChits);
    }

    function normalizeIntegerInput(event) {
        const input = event.target;
        const max = input.hasAttribute("max") ? parseInt(input.getAttribute("max"), 10) : 99;
        const value = input.value.replace(/[^\d]/g, "");
        input.value = value === "" ? "0" : String(clampInteger(value, 0, max));
        updateSettingsTotals();
    }

    function start() {
        state.mode = readMode();
        writeMode(state.mode);
        buildTiles();
        updateModeControls();
        populateSettingsModal();
        fillTiles();

        const combinedModal = document.getElementById("combinedModal");
        if (combinedModal) {
            combinedModal.addEventListener("show.bs.modal", populateSettingsModal);
        }

        document.querySelectorAll(".settings-number-input").forEach((input) => {
            input.addEventListener("input", normalizeIntegerInput);
            input.addEventListener("blur", normalizeIntegerInput);
        });

        const adjacentInput = document.getElementById("adjacent_6_8_input");
        if (adjacentInput) {
            adjacentInput.addEventListener("change", () => toggleSetting("6_8"));
        }
    }

    window.generateBoard = generateBoard;
    window.populateSettingsModal = populateSettingsModal;
    window.saveCustomSettings = saveCustomSettings;
    window.resetCurrentBoardSettings = resetCurrentBoardSettings;
    window.setBoardMode = switchBoardMode;
    window.switchBoardMode = switchBoardMode;
    window.toggleSetting = toggleSetting;
    window.toggleDisplaySetting = function () {};
    window.selectMode = function () {
        const selectedMode = document.getElementById("pick-mode");

        if (selectedMode) {
            switchBoardMode(selectedMode.value);
            return;
        }

        syncModeFromDom();
        updateModeControls();
        populateSettingsModal();
        fillTiles();
    };
    window.selectShuffle = generateBoard;

    start();
}());
