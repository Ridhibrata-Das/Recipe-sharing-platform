import Link from 'next/link'

export default function Home() {
  return (
    <div className="container mx-auto px-4">
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Share, Discover & Enjoy
          <span className="text-primary-600"> Delicious Recipes</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Join our community of food lovers and explore thousands of recipes from around the world
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/auth/signup"
            className="btn-primary text-lg px-8 py-3"
          >
            Get Started Free
          </Link>
          <Link
            href="/recipes"
            className="btn-secondary text-lg px-8 py-3"
          >
            Browse Recipes
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">👨‍🍳</div>
            <h2 className="text-2xl font-semibold mb-4">Share Recipes</h2>
            <p className="text-gray-600">
              Share your favorite recipes with the community and help others discover new dishes. Get feedback and connect with fellow cooks.
            </p>
          </div>
          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">🔍</div>
            <h2 className="text-2xl font-semibold mb-4">Discover Recipes</h2>
            <p className="text-gray-600">
              Browse through thousands of recipes from around the world. Filter by cuisine, category, cooking time, and difficulty level.
            </p>
          </div>
          <div className="card text-center hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">⭐</div>
            <h2 className="text-2xl font-semibold mb-4">Rate & Review</h2>
            <p className="text-gray-600">
              Rate recipes, leave comments, and share your cooking experiences. Help others find the best recipes.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-50 rounded-lg my-16">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to start cooking?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of home cooks sharing their favorite recipes
          </p>
          <Link
            href="/auth/signup"
            className="btn-primary text-lg px-8 py-3"
          >
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  )
}

