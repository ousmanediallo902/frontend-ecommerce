import React from 'react';

const MainContent = ({ darkMode, user }) => {
  return (
    <main className="flex-1 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className={`rounded-2xl p-8 mb-8 transition-all duration-300 ${
          darkMode 
            ? 'bg-gradient-to-r from-gray-800 to-gray-900' 
            : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-xl'
        }`}>
          <h1 className="text-4xl lg:text-6xl font-bold mb-4">
            Bienvenue{user ? `, ${user.name.split(' ')[0]}` : ''} !
          </h1>
          <p className="text-xl opacity-90 mb-6">
            Découvrez une expérience utilisateur exceptionnelle
          </p>
          <button className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
            darkMode 
              ? 'bg-white text-gray-900 hover:bg-gray-100' 
              : 'bg-white text-indigo-600 hover:bg-gray-100'
          }`}>
            Commencer maintenant
          </button>
        </div>

        {/* Grid de fonctionnalités */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[
            { title: 'Design Moderne', desc: 'Interface élégante et intuitive', icon: '🎨' },
            { title: 'Responsive', desc: 'Adapté à tous les appareils', icon: '📱' },
            { title: 'Sécurisé', desc: 'Protection des données', icon: '🔒' },
            { title: 'Rapide', desc: 'Performances optimales', icon: '⚡' },
            { title: 'Accessible', desc: 'Conforme aux normes', icon: '♿' },
            { title: 'Support', desc: 'Assistance 24/7', icon: '💬' },
          ].map((feature, index) => (
            <div 
              key={index}
              className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                darkMode 
                  ? 'bg-gray-800 hover:bg-gray-700' 
                  : 'bg-white hover:shadow-lg border border-gray-100'
              }`}
            >
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className={`text-xl font-semibold mb-2 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {feature.title}
              </h3>
              <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Section statistiques */}
        <div className={`rounded-2xl p-6 ${
          darkMode ? 'bg-gray-800' : 'bg-white border border-gray-200'
        }`}>
          <h2 className={`text-2xl font-bold mb-6 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Statistiques
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Utilisateurs', value: '10K+', color: 'from-blue-500 to-cyan-500' },
              { label: 'Projets', value: '500+', color: 'from-green-500 to-emerald-500' },
              { label: 'Taux de satisfaction', value: '98%', color: 'from-purple-500 to-pink-500' },
              { label: 'Support', value: '24/7', color: 'from-orange-500 to-red-500' },
            ].map((stat, index) => (
              <div key={index} className="text-center p-4">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${stat.color} text-white text-2xl font-bold mb-2`}>
                  {stat.value}
                </div>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default MainContent;