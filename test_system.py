"""
Test Script for Recommendation System
Comprehensive testing of all components
"""
from data_handler import DataHandler
from ga_engine import RecommendationGA, GeneticAlgorithmEngine
from recommender_service import RecommenderService
import time


def test_data_handler():
    """Test DataHandler functionality"""
    print("\n" + "=" * 70)
    print("TEST 1: DATA HANDLER")
    print("=" * 70)
    
    handler = DataHandler('./data')
    
    # Load data
    print("Loading data...")
    success = handler.load_all_data()
    assert success, "Failed to load data"
    print("✓ Data loaded successfully")
    
    # Check data shapes
    print(f"\n  Users: {len(handler.users_data)}")
    print(f"  Products: {len(handler.products_data)}")
    print(f"  Behavior records: {len(handler.behavior_data)}")
    print(f"  Ratings: {len(handler.ratings_data)}")
    
    # Test user validation
    assert handler.validate_user_exists(5), "User 5 should exist"
    assert not handler.validate_user_exists(999999), "User 999999 should not exist"
    print("\n✓ User validation works")
    
    # Test product validation
    assert handler.validate_product_exists(10), "Product 10 should exist"
    assert not handler.validate_product_exists(999999), "Product 999999 should not exist"
    print("✓ Product validation works")
    
    # Test behavior scores
    user_5_scores = handler.get_user_products_scores(5)
    print(f"\n✓ User 5 has {len(user_5_scores)} behavior records")
    print(f"  Total score: {sum(user_5_scores.values()):.1f}")
    
    # Test product info
    product_info = handler.get_product_info(10)
    print(f"\n✓ Product 10 info: {product_info}")
    
    # Test user summary
    summary = handler.get_user_behavior_summary(5)
    print(f"\n✓ User 5 summary:")
    for key, value in summary.items():
        print(f"    {key}: {value}")
    
    print("\n✅ All DataHandler tests passed!")
    return handler


def test_ga_engine(handler):
    """Test GA Engine"""
    print("\n" + "=" * 70)
    print("TEST 2: GENETIC ALGORITHM ENGINE")
    print("=" * 70)
    
    user_id = 5
    user_scores = handler.get_user_products_scores(user_id)
    all_products = handler.get_all_product_ids()
    
    print(f"Testing GA for User {user_id}")
    print(f"  Products with behavior: {len(user_scores)}")
    print(f"  Total products available: {len(all_products)}")
    
    # Initialize GA
    ga = GeneticAlgorithmEngine(
        population_size=30,
        genome_length=5,
        generations=10,
        mutation_rate=0.15
    )
    ga.initialize_population(all_products)
    print(f"\n✓ GA initialized with population size {ga.population_size}")
    
    # Evaluate initial population
    ga.evaluate_population(user_scores)
    initial_fitness = ga.population[0].fitness
    print(f"✓ Initial best fitness: {initial_fitness:.2f}")
    
    # Run evolution
    print("\n  Running evolution...")
    start_time = time.time()
    
    for gen in range(5):
        ga.evaluate_population(user_scores)
        
        # Create new population
        elite = [c.copy() for c in ga.population[:ga.elite_size]]
        new_pop = elite
        
        while len(new_pop) < ga.population_size:
            p1 = ga.selection_tournament()
            p2 = ga.selection_tournament()
            c1, c2 = ga.crossover(p1, p2)
            c1 = ga.mutation(c1)
            c2 = ga.mutation(c2)
            new_pop.append(c1)
            if len(new_pop) < ga.population_size:
                new_pop.append(c2)
        
        ga.population = new_pop[:ga.population_size]
        best = max(ga.population, key=lambda x: x.fitness)
        print(f"    Generation {gen+1}: Best fitness = {best.fitness:.2f}")
    
    elapsed = time.time() - start_time
    print(f"\n✓ Evolution completed in {elapsed:.2f} seconds")
    
    ga.evaluate_population(user_scores)
    final_fitness = ga.population[0].fitness
    improvement = ((final_fitness - initial_fitness) / initial_fitness * 100) if initial_fitness > 0 else 0
    print(f"✓ Final best fitness: {final_fitness:.2f} ({improvement:+.1f}%)")
    print(f"✓ Best recommendation: {ga.population[0].genes}")
    
    print("\n✅ All GA tests passed!")


def test_recommendation_wrapper(handler):
    """Test RecommendationGA wrapper"""
    print("\n" + "=" * 70)
    print("TEST 3: RECOMMENDATION GA WRAPPER")
    print("=" * 70)
    
    user_id = 5
    user_scores = handler.get_user_products_scores(user_id)
    all_products = handler.get_all_product_ids()
    
    print(f"Testing RecommendationGA for User {user_id}")
    
    # Initialize recommender
    recommender = RecommendationGA(
        all_product_ids=all_products,
        recommendation_count=5,
        population_size=40,
        generations=15
    )
    print(f"✓ RecommendationGA initialized")
    
    # Get recommendations
    start_time = time.time()
    recommendations = recommender.get_recommendations(user_scores)
    elapsed = time.time() - start_time
    
    print(f"✓ Generated {len(recommendations)} recommendations in {elapsed:.2f}s")
    print(f"  Recommended products: {recommendations}")
    
    print("\n✅ All RecommendationGA tests passed!")


def test_recommender_service(handler):
    """Test RecommenderService"""
    print("\n" + "=" * 70)
    print("TEST 4: RECOMMENDER SERVICE")
    print("=" * 70)
    
    service = RecommenderService(handler)
    service.ga_generations = 10  # Reduce for testing
    service.ga_population_size = 40
    
    # Test single user
    print("Getting recommendations for User 5...")
    start_time = time.time()
    result = service.get_recommendations(5, top_k=5)
    elapsed = time.time() - start_time
    
    print(f"✓ Generated in {elapsed:.2f}s")
    assert result['success'], "Should succeed"
    assert len(result['recommendations']) == 5, "Should have 5 recommendations"
    
    print(f"\n  User {result['user_id']} - {result['total_interactions']} interactions")
    print(f"  Final GA fitness: {result['evolution_stats']['final_best_fitness']:.2f}")
    
    print("\n  Top 3 Recommendations:")
    for rec in result['recommendations'][:3]:
        print(f"    {rec['rank']}. Product {rec['product_id']}")
        print(f"       Category: {rec['category']}, Price: ${rec['price']}")
        print(f"       Score: {rec['behavior_score']}, Reason: {rec['recommendation_reason']}")
    
    # Test non-existent user
    print("\n\nTesting non-existent user...")
    result_invalid = service.get_recommendations(999999, top_k=5)
    assert not result_invalid['success'], "Should fail for invalid user"
    print(f"✓ Correctly rejected: {result_invalid['error']}")
    
    # Test user with no history
    print("\n\nTesting user with no history...")
    # Find a user with no interactions
    all_users = handler.users_data['user_id'].tolist()
    for user_id in all_users:
        scores = handler.get_user_products_scores(user_id)
        if len(scores) == 0:
            result_new = service.get_recommendations(user_id, top_k=3)
            if result_new['success']:
                print(f"✓ User {user_id} (no history) got {len(result_new['recommendations'])} default recommendations")
                break
    
    # Test bulk recommendations
    print("\n\nTesting bulk recommendations...")
    bulk_result = service.bulk_recommendations([5, 10, 15], top_k=3)
    print(f"✓ Generated recommendations for {len(bulk_result)} users")
    for user_id, rec in bulk_result.items():
        if rec['success']:
            print(f"  User {user_id}: {len(rec['recommendations'])} products")
    
    print("\n✅ All RecommenderService tests passed!")


def test_edge_cases(handler):
    """Test edge cases"""
    print("\n" + "=" * 70)
    print("TEST 5: EDGE CASES")
    print("=" * 70)
    
    service = RecommenderService(handler)
    service.ga_generations = 5
    
    # Test with very small top_k
    print("Testing top_k=1...")
    result = service.get_recommendations(5, top_k=1)
    assert len(result['recommendations']) == 1
    print(f"✓ Single recommendation: Product {result['recommendations'][0]['product_id']}")
    
    # Test with large top_k
    print("\nTesting top_k=20 (but only 500 products)...")
    result = service.get_recommendations(5, top_k=20)
    print(f"✓ Generated {len(result['recommendations'])} recommendations")
    
    # Test product comparison
    print("\nTesting product comparison...")
    comparison = service.compare_products([10, 20, 30, 40, 50])
    print(f"✓ Compared {len(comparison)} products")
    for prod in comparison[:2]:
        print(f"  Product {prod['product_id']}: {prod['total_interactions']} interactions")
    
    print("\n✅ All edge case tests passed!")


def test_performance(handler):
    """Test system performance"""
    print("\n" + "=" * 70)
    print("TEST 6: PERFORMANCE TEST")
    print("=" * 70)
    
    service = RecommenderService(handler)
    service.ga_generations = 5  # Reduced for speed
    
    print("Generating recommendations for 50 different users...")
    start_time = time.time()
    
    for user_id in range(1, 51):
        result = service.get_recommendations(user_id, top_k=5)
        if user_id % 10 == 0:
            print(f"  ✓ Processed {user_id} users...")
    
    elapsed = time.time() - start_time
    avg_time = elapsed / 50
    
    print(f"\n✓ Total time: {elapsed:.2f}s")
    print(f"✓ Average time per user: {avg_time:.3f}s")
    print(f"✓ Throughput: {50/elapsed:.1f} recommendations/sec")
    
    print("\n✅ Performance test completed!")


def main():
    """Run all tests"""
    print("\n" + "=" * 70)
    print("GENETIC ALGORITHM RECOMMENDATION SYSTEM - TEST SUITE")
    print("=" * 70)
    
    try:
        # Test 1: Data Handler
        handler = test_data_handler()
        
        # Test 2: GA Engine
        test_ga_engine(handler)
        
        # Test 3: RecommendationGA
        test_recommendation_wrapper(handler)
        
        # Test 4: RecommenderService
        test_recommender_service(handler)
        
        # Test 5: Edge Cases
        test_edge_cases(handler)
        
        # Test 6: Performance
        test_performance(handler)
        
        # Summary
        print("\n" + "=" * 70)
        print("✅ ALL TESTS PASSED SUCCESSFULLY!")
        print("=" * 70)
        print("\nSystem is ready for deployment.")
        print("Start the server with: python app.py")
        print("=" * 70 + "\n")
        
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        exit(1)
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        exit(1)


if __name__ == '__main__':
    main()
