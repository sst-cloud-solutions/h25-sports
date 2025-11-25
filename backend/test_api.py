"""
Simple API test script to verify all endpoints work correctly.
Run the server first with: python run.py
Then run this script in another terminal: python test_api.py
"""
import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_endpoint(endpoint, description):
    """Test a single endpoint."""
    url = f"{BASE_URL}{endpoint}"
    print(f"\nTesting: {description}")
    print(f"Endpoint: {endpoint}")

    try:
        response = requests.get(url, timeout=5)
        print(f"Status Code: {response.status_code}")

        if response.status_code == 200:
            data = response.json()
            print(f"Response Preview: {json.dumps(data, indent=2)[:200]}...")
            print("SUCCESS")
            return True
        else:
            print(f"FAILED: {response.text}")
            return False
    except requests.exceptions.ConnectionError:
        print("ERROR: Cannot connect to server. Make sure the server is running.")
        return False
    except Exception as e:
        print(f"ERROR: {e}")
        return False


def main():
    """Run all API tests."""
    print("=" * 60)
    print("Sports Analytics Platform - API Test Suite")
    print("=" * 60)

    # Wait for server to be ready
    print("\nWaiting for server to be ready...")
    time.sleep(2)

    tests = [
        # Root and health
        ("/", "Root endpoint - API info"),
        ("/health", "Health check"),

        # Match endpoints
        ("/api/match/info", "Match information"),
        ("/api/match/stats", "Match statistics"),
        ("/api/match/minute", "Current match minute"),

        # Player endpoints
        ("/api/players/list", "All players list"),
        ("/api/players/list?limit=5", "Top 5 players"),
        ("/api/players/fernandes_b", "Bruno Fernandes details"),
        ("/api/players/ronaldo_c", "Cristiano Ronaldo details"),
        ("/api/players/top/goals", "Top goal scorers"),
        ("/api/players/top/assists?limit=3", "Top 3 assists"),
        ("/api/players/team/Manchester United", "Manchester United players"),

        # Event endpoints
        ("/api/events/timeline", "Full match timeline"),
        ("/api/events/timeline?start=0&end=45", "First half timeline"),
        ("/api/events/goals", "All goals"),
        ("/api/events/cards", "All cards"),
        ("/api/events/substitutions", "All substitutions"),
        ("/api/events/key-moments", "Key moments"),
        ("/api/events/minute/23", "Events at minute 23"),
        ("/api/events/commentary", "Match commentary"),

        # Stats endpoints
        ("/api/stats/overall", "Overall statistics"),
        ("/api/stats/comparison", "Team comparison"),
    ]

    results = []
    for endpoint, description in tests:
        result = test_endpoint(endpoint, description)
        results.append((endpoint, result))
        time.sleep(0.5)  # Small delay between requests

    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)

    passed = sum(1 for _, result in results if result)
    total = len(results)

    print(f"\nTotal Tests: {total}")
    print(f"Passed: {passed}")
    print(f"Failed: {total - passed}")
    print(f"Success Rate: {(passed/total)*100:.1f}%")

    if passed == total:
        print("\nALL TESTS PASSED!")
    else:
        print("\nFailed endpoints:")
        for endpoint, result in results:
            if not result:
                print(f"  - {endpoint}")

    print("=" * 60)


if __name__ == '__main__':
    main()
