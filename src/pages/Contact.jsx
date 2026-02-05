import React from 'react';

const Contact = ({ darkMode }) => {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className={`rounded-2xl p-8 ${
        darkMode ? 'bg-gray-800' : 'bg-white border border-gray-200'
      }`}>
        <h1 className={`text-3xl font-bold mb-6 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          📞 Contactez-nous
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className={`text-xl font-semibold mb-4 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Informations de contact
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">📧</span>
                <div>
                  <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Email</p>
                  <p className={darkMode ? 'text-white' : 'text-gray-900'}>contact@example.com</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className="text-2xl">📱</span>
                <div>
                  <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Téléphone</p>
                  <p className={darkMode ? 'text-white' : 'text-gray-900'}>+33 1 23 45 67 89</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Adresse</p>
                  <p className={darkMode ? 'text-white' : 'text-gray-900'}>123 Rue Example, Paris</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className={`text-xl font-semibold mb-4 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Formulaire de contact
            </h2>
            
            <form className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Nom
                </label>
                <input 
                  type="text" 
                  className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-indigo-500' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500'
                  }`}
                  placeholder="Votre nom"
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Email
                </label>
                <input 
                  type="email" 
                  className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-indigo-500' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500'
                  }`}
                  placeholder="votre@email.com"
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Message
                </label>
                <textarea 
                  rows="4"
                  className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-indigo-500' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500'
                  }`}
                  placeholder="Votre message..."
                ></textarea>
              </div>
              
              <button 
                type="submit"
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                  darkMode 
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white'
                }`}
              >
                Envoyer le message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;