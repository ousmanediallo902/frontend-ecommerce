import React from 'react';

const About = ({ darkMode }) => {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className={`rounded-2xl p-8 ${
        darkMode ? 'bg-gray-800' : 'bg-white border border-gray-200'
      }`}>
        <h1 className={`text-3xl font-bold mb-6 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          ℹ️ À propos de nous
        </h1>
        
        <div className="prose max-w-none">
          <p className={`text-lg mb-6 ${
            darkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Bienvenue sur notre plateforme moderne développée avec React.js et Tailwind CSS.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className={`text-xl font-semibold mb-4 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                🎯 Notre Mission
              </h2>
              <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                Créer des expériences utilisateur exceptionnelles avec des technologies modernes
                et des designs innovants.
              </p>
            </div>
            
            <div>
              <h2 className={`text-xl font-semibold mb-4 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                💡 Notre Vision
              </h2>
              <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                Révolutionner la façon dont les utilisateurs interagissent avec les applications web
                grâce à des interfaces intuitives et responsives.
              </p>
            </div>
          </div>
          
          <h2 className={`text-2xl font-semibold mb-4 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Technologies utilisées
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { name: 'React.js', icon: '⚛️' },
              { name: 'Tailwind CSS', icon: '🎨' },
              { name: 'React Router', icon: '🔄' },
              { name: 'JavaScript', icon: '📜' },
            ].map((tech, index) => (
              <div 
                key={index}
                className={`p-4 rounded-lg text-center transition-transform hover:scale-105 ${
                  darkMode ? 'bg-gray-700' : 'bg-gray-100'
                }`}
              >
                <div className="text-3xl mb-2">{tech.icon}</div>
                <p className={darkMode ? 'text-white' : 'text-gray-900'}>
                  {tech.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;