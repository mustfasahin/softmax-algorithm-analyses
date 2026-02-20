// ==========================================
// Softmax Load Balancer Simulation
// ==========================================

// Box-Muller transform for normal distribution
function randomNormal(mean: number, stdDev: number): number {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); //Converting [0,1) to (0,1)
    while(v === 0) v = Math.random();
    const num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return num * stdDev + mean;
}

// ------------------------------------------
// 1. Environment Simulation
// ------------------------------------------
class ServerEnvironment {
    private trueLatencies: number[];
    private readonly numServers: number;

    constructor(numServers: number, initialMean: number = 100) {
        this.numServers = numServers;
        this.trueLatencies = Array(this.numServers)
            .fill(0)
            .map(() => randomNormal(initialMean, 20)); 
    }

    // Step the environment to simulate non-stationary distribution
    public step() {
        // Random walk for each server's true latency
        for (let i = 0; i < this.numServers; i++) {
            this.trueLatencies[i] += randomNormal(0, 2); // Shift mean by a random walk
            // Ensure latency doesn't go below a certain threshold
            if (this.trueLatencies[i] < 10) {
                this.trueLatencies[i] = 10;
            }
        }
    }

    // Get latency with some noise
    public getLatency(serverIndex: number): number {
        const mean = this.trueLatencies[serverIndex];
        const observed = randomNormal(mean, 10); // Noise standard deviation is 10
        return Math.max(1, observed); // Minimum latency is 1ms
    }

    // Deep copy environment state (useful for comparing algorithms fairly)
    public getState(): number[] {
        return [...this.trueLatencies];
    }

    public setState(state: number[]) {
        this.trueLatencies = [...state];
    }
}

// ------------------------------------------
// 2. Load Balancers
// ------------------------------------------
interface LoadBalancer {
    selectServer(): number;
    update(server: number, latency: number): void;
}

// Softmax Load Balancer
class SoftmaxBalancer implements LoadBalancer {
    private qValues: number[]; // Estimated rewards (-latency)
    private readonly numServers: number;
    private readonly tau: number; // Temperature
    private readonly alpha: number; // Step-size (learning rate) for non-stationary environments

    constructor(numServers: number, tau: number = 10.0, alpha: number = 0.1) {
        this.numServers = numServers;
        this.tau = tau;
        this.alpha = alpha;
        // Optimistic initial values to encourage early exploration
        this.qValues = Array(this.numServers).fill(-50); 
    }

    selectServer(): number {
        // Calculate probabilities using Softmax
        const maxQ = Math.max(...this.qValues); // For numerical stability
        const expValues = this.qValues.map(q => Math.exp((q - maxQ) / this.tau));
        const sumExp = expValues.reduce((a, b) => a + b, 0);
        const probabilities = expValues.map(exp => exp / sumExp);

        // Roulette wheel selection
        const rand = Math.random();
        let cumulativeProb = 0;
        for (let i = 0; i < this.numServers; i++) {
            cumulativeProb += probabilities[i];
            if (rand <= cumulativeProb) {
                return i;
            }
        }
        return this.numServers - 1; // Fallback
    }

    update(server: number, latency: number): void {
        const reward = -latency; // We want to maximize reward (minimize latency)
        // Constant step-size update for non-stationary environments
        this.qValues[server] = this.qValues[server] + this.alpha * (reward - this.qValues[server]);
    }
}

// Round Robin Load Balancer
class RoundRobinBalancer implements LoadBalancer {
    private readonly numServers: number;
    private currentIndex: number = 0;

    constructor(numServers: number) {
        this.numServers = numServers;
    }

    selectServer(): number {
        const server = this.currentIndex;
        this.currentIndex = (this.currentIndex + 1) % this.numServers;
        return server;
    }

    update(server: number, latency: number): void {
        // Round Robin ignores feedback
    }
}

// Random Load Balancer
class RandomBalancer implements LoadBalancer {
    private readonly numServers: number;

    constructor(numServers: number) {
        this.numServers = numServers;
    }

    selectServer(): number {
        return Math.floor(Math.random() * this.numServers);
    }

    update(server: number, latency: number): void {
        // Random ignores feedback
    }
}

// ------------------------------------------
// 3. Simulation & Analysis
// ------------------------------------------
const NUM_SERVERS = 10;
const STEPS = 10000;

function runSimulation() {
    console.log(`=== Softmax Load Balancer Analizi ===`);
    console.log(`Sunucu Sayısı (K): ${NUM_SERVERS}`);
    console.log(`İstek Sayısı (N): ${STEPS}\n`);

    // Create environment
    const env = new ServerEnvironment(NUM_SERVERS);
    
    // Generate pre-determined paths for fair comparison
    const envStates: number[][] = [];
    for (let i = 0; i < STEPS; i++) {
        envStates.push(env.getState());
        env.step();
    }

    const algorithms = [
        { name: 'Softmax Action Selection (\u03C4=5, \u03B1=0.1)', balancer: new SoftmaxBalancer(NUM_SERVERS, 5.0, 0.1) },
        { name: 'Softmax Action Selection (\u03C4=20, \u03B1=0.1)', balancer: new SoftmaxBalancer(NUM_SERVERS, 20.0, 0.1) },
        { name: 'Round Robin', balancer: new RoundRobinBalancer(NUM_SERVERS) },
        { name: 'Random Selection', balancer: new RandomBalancer(NUM_SERVERS) }
    ];

    for (const algo of algorithms) {
        let totalLatency = 0;

        for (let i = 0; i < STEPS; i++) {
            env.setState(envStates[i]); // Restore exact environment state for fair comparison
            
            const server = algo.balancer.selectServer();
            const latency = env.getLatency(server);
            
            algo.balancer.update(server, latency);
            totalLatency += latency;
        }

        const avgLatency = totalLatency / STEPS;
        console.log(`${algo.name.padEnd(45)} | Ortalama Gecikme: ${avgLatency.toFixed(2)} ms`);
    }

    console.log(`\nAnaliz Sonucu:`);
    console.log(`Softmax algoritması, geçmiş sürelerden öğrenerek en düşük gecikmeye sahip sunucuları olasılıksal olarak seçer. \u03C4 (temperature) parametresi, keşif ve sömürü arasındaki dengeyi ayarlar. Düşük \u03C4 sömürüyü (exploitation) artırır, yüksek \u03C4 ise keşfi (exploration) artırır.`);
}

runSimulation();
