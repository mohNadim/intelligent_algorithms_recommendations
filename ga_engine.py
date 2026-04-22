"""
Genetic Algorithm Engine
Manual implementation without external AI libraries
Generates and optimizes product recommendations using GA
"""
import random
from typing import List, Dict, Tuple
from copy import deepcopy


class Chromosome:
    """
    Represents a single chromosome (candidate solution)
    Chromosome = List of product IDs (recommendation set)
    """
    
    def __init__(self, genes: List[int], fitness: float = 0):
        """
        Initialize Chromosome
        
        Args:
            genes: List of product IDs
            fitness: Fitness score (calculated later)
        """
        self.genes = genes  # List of product IDs
        self.fitness = fitness
    
    def __repr__(self):
        return f"Chromosome(genes={self.genes}, fitness={self.fitness:.2f})"
    
    def copy(self):
        """Create a deep copy of this chromosome"""
        return Chromosome(self.genes.copy(), self.fitness)


class GeneticAlgorithmEngine:
    """
    Manual implementation of Genetic Algorithm for recommendations
    
    Components:
    - Population: Set of chromosomes (product recommendation lists)
    - Fitness: Score based on user behavior (views, clicks, purchases)
    - Selection: Choose best chromosomes for reproduction
    - Crossover: Combine two chromosomes to create offspring
    - Mutation: Randomly modify chromosomes to maintain diversity
    """
    
    def __init__(
        self,
        population_size: int = 50,
        genome_length: int = 5,  # Number of products per recommendation
        generations: int = 20,
        mutation_rate: float = 0.15,
        crossover_rate: float = 0.8,
        elite_size: int = 5
    ):
        """
        Initialize GA Engine
        
        Args:
            population_size: Number of chromosomes in population
            genome_length: Number of genes (products) per chromosome
            generations: Number of generations to evolve
            mutation_rate: Probability of mutation (0-1)
            crossover_rate: Probability of crossover (0-1)
            elite_size: Number of best solutions to preserve each generation
        """
        self.population_size = population_size
        self.genome_length = genome_length
        self.generations = generations
        self.mutation_rate = mutation_rate
        self.crossover_rate = crossover_rate
        self.elite_size = elite_size
        
        self.population = []
        self.best_solution = None
        self.evolution_history = []
    
    def initialize_population(
        self,
        all_product_ids: List[int]
    ):
        """
        Initialize: Generate random population
        
        Args:
            all_product_ids: List of all available product IDs
        """
        self.all_products = all_product_ids.copy()
        self.population = []
        
        for _ in range(self.population_size):
            # Randomly select genome_length unique products
            genes = random.sample(
                self.all_products,
                min(self.genome_length, len(self.all_products))
            )
            chromosome = Chromosome(genes)
            self.population.append(chromosome)
    
    def calculate_fitness(
        self,
        chromosome: Chromosome,
        user_behavior_scores: Dict[int, float]
    ) -> float:
        """
        Fitness = Sum of behavior scores for products in this chromosome
        
        Args:
            chromosome: The chromosome to evaluate
            user_behavior_scores: Dict mapping product_id -> behavior score
            
        Returns:
            Total fitness score
        """
        total_score = 0.0
        for product_id in chromosome.genes:
            # Get score for this product, default to 0 if not in user history
            score = user_behavior_scores.get(product_id, 0)
            total_score += score
        
        return total_score
    
    def evaluate_population(
        self,
        user_behavior_scores: Dict[int, float]
    ):
        """
        Evaluate: Calculate fitness for entire population
        
        Args:
            user_behavior_scores: Dict mapping product_id -> behavior score
        """
        for chromosome in self.population:
            chromosome.fitness = self.calculate_fitness(
                chromosome,
                user_behavior_scores
            )
        
        # Sort by fitness (descending)
        self.population.sort(key=lambda x: x.fitness, reverse=True)
        
        # Track best solution
        self.best_solution = self.population[0].copy()
    
    def selection_tournament(self, tournament_size: int = 3) -> Chromosome:
        """
        Selection: Tournament Selection
        Randomly select tournament_size chromosomes and return the best
        
        Args:
            tournament_size: Number of chromosomes in each tournament
            
        Returns:
            Selected chromosome
        """
        tournament = random.sample(self.population, tournament_size)
        # Return the one with highest fitness
        return max(tournament, key=lambda x: x.fitness).copy()
    
    def crossover(
        self,
        parent1: Chromosome,
        parent2: Chromosome
    ) -> Tuple[Chromosome, Chromosome]:
        """
        Crossover: Single-point crossover
        Combines genes from two parents to create offspring
        
        Args:
            parent1: First parent chromosome
            parent2: Second parent chromosome
            
        Returns:
            Tuple of two offspring chromosomes
        """
        if random.random() > self.crossover_rate:
            # No crossover, return copies of parents
            return parent1.copy(), parent2.copy()
        
        # Single-point crossover (skip if genome_length is 1)
        if len(parent1.genes) <= 1:
            return parent1.copy(), parent2.copy()
        
        crossover_point = random.randint(1, len(parent1.genes) - 1)
        
        # Create offspring by combining parent genes
        child1_genes = parent1.genes[:crossover_point] + parent2.genes[crossover_point:]
        child2_genes = parent2.genes[:crossover_point] + parent1.genes[crossover_point:]
        
        # Remove duplicates while maintaining diversity
        child1_genes = self._remove_duplicates(child1_genes)
        child2_genes = self._remove_duplicates(child2_genes)
        
        return Chromosome(child1_genes), Chromosome(child2_genes)
    
    def mutation(self, chromosome: Chromosome) -> Chromosome:
        """
        Mutation: Randomly replace one gene with a random product
        Maintains population diversity
        
        Args:
            chromosome: Chromosome to mutate
            
        Returns:
            Mutated chromosome
        """
        mutated = chromosome.copy()
        
        if random.random() < self.mutation_rate:
            # Select random position in genes
            mutation_pos = random.randint(0, len(mutated.genes) - 1)
            
            # Replace with a random product (different from current)
            available_products = [
                p for p in self.all_products 
                if p not in mutated.genes
            ]
            
            if available_products:
                mutated.genes[mutation_pos] = random.choice(available_products)
        
        return mutated
    
    def _remove_duplicates(self, gene_list: List[int]) -> List[int]:
        """
        Remove duplicates from gene list while preserving order
        Fill gaps with random products
        
        Args:
            gene_list: List of genes
            
        Returns:
            List with duplicates removed and filled to chromosome length
        """
        seen = set()
        unique = []
        
        for gene in gene_list:
            if gene not in seen:
                unique.append(gene)
                seen.add(gene)
        
        # If we lost genes due to duplicate removal, add new ones
        while len(unique) < self.genome_length:
            candidate = random.choice(self.all_products)
            if candidate not in seen:
                unique.append(candidate)
                seen.add(candidate)
        
        return unique[:self.genome_length]
    
    def evolve(
        self,
        user_behavior_scores: Dict[int, float]
    ) -> List[int]:
        """
        Run: Execute the GA for specified generations
        
        Args:
            user_behavior_scores: Dict mapping product_id -> behavior score
            
        Returns:
            Best recommendation list (list of product IDs)
        """
        self.evolution_history = []
        
        for generation in range(self.generations):
            # Step 1: Evaluate fitness
            self.evaluate_population(user_behavior_scores)
            
            # Track best fitness per generation
            best_fitness = self.population[0].fitness
            self.evolution_history.append({
                'generation': generation,
                'best_fitness': best_fitness,
                'avg_fitness': sum(c.fitness for c in self.population) / len(self.population)
            })
            
            # Step 2: Elite preservation (keep best solutions)
            elite = [c.copy() for c in self.population[:self.elite_size]]
            
            # Step 3: Create new population
            new_population = elite  # Start with elite
            
            while len(new_population) < self.population_size:
                # Selection
                parent1 = self.selection_tournament()
                parent2 = self.selection_tournament()
                
                # Crossover
                child1, child2 = self.crossover(parent1, parent2)
                
                # Mutation
                child1 = self.mutation(child1)
                child2 = self.mutation(child2)
                
                new_population.append(child1)
                if len(new_population) < self.population_size:
                    new_population.append(child2)
            
            # Update population (trim to exact size)
            self.population = new_population[:self.population_size]
        
        # Final evaluation
        self.evaluate_population(user_behavior_scores)
        
        return self.population[0].genes
    
    def get_best_solution(self) -> List[int]:
        """Get the best solution found"""
        if self.best_solution:
            return self.best_solution.genes
        return []
    
    def get_evolution_stats(self) -> List[Dict]:
        """Get statistics for each generation (for analysis)"""
        return self.evolution_history


class RecommendationGA:
    """
    Wrapper for GA-based recommendations
    Simplifies the interface for the recommender service
    """
    
    def __init__(
        self,
        all_product_ids: List[int],
        recommendation_count: int = 5,
        population_size: int = 50,
        generations: int = 20
    ):
        """
        Initialize RecommendationGA
        
        Args:
            all_product_ids: List of all available products
            recommendation_count: Number of products to recommend
            population_size: GA population size
            generations: Number of GA generations
        """
        self.all_product_ids = all_product_ids
        self.recommendation_count = recommendation_count
        
        self.ga = GeneticAlgorithmEngine(
            population_size=population_size,
            genome_length=recommendation_count,
            generations=generations,
            mutation_rate=0.15,
            crossover_rate=0.8,
            elite_size=max(3, population_size // 10)
        )
        self.ga.initialize_population(all_product_ids)
    
    def get_recommendations(
        self,
        user_behavior_scores: Dict[int, float]
    ) -> List[int]:
        """
        Get top recommendations for a user
        
        Args:
            user_behavior_scores: Dict mapping product_id -> behavior score
            
        Returns:
            List of recommended product IDs (sorted by fitness contribution)
        """
        recommendations = self.ga.evolve(user_behavior_scores)
        return recommendations[:self.recommendation_count]
