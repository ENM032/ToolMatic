import { memo } from 'react';
import { Calculator, Percent, ShoppingCart, History, Download, Shield, Zap, Users, Heart } from 'lucide-react';

const AboutPage: React.FC = memo(() => {
  const features = [
    {
      icon: <Calculator className="w-8 h-8" />,
      title: 'Multiple Calculators',
      description: 'Percentage calculations and sales discount tools in one place.'
    },
    {
      icon: <History className="w-8 h-8" />,
      title: 'Calculation History',
      description: 'Keep track of all your calculations with detailed history and search.'
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: 'Export Data',
      description: 'Export your calculation history to JSON format for backup or analysis.'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Privacy First',
      description: 'All calculations are performed locally. Your data never leaves your device.'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Fast & Responsive',
      description: 'Lightning-fast calculations with a modern, responsive interface.'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'User Friendly',
      description: 'Intuitive design that makes complex calculations simple and accessible.'
    }
  ];

  const tools = [
    {
      icon: <Percent className="w-12 h-12 text-blue-600" />,
      title: 'Percentage Calculator',
      description: 'Calculate percentages with multiple modes including percentage of a number, percentage increase/decrease, and finding what percentage one number is of another.',
      features: [
        'Percentage of a Number: Find X% of Y',
        'Percentage Increase: Calculate percentage growth',
        'Percentage Decrease: Calculate percentage reduction',
        'Find Percentage: What % is X of Y?'
      ],
      useCases: [
        'Calculate tips and discounts',
        'Determine grade percentages',
        'Analyze business growth rates',
        'Compare data changes over time'
      ]
    },
    {
      icon: <ShoppingCart className="w-12 h-12 text-green-600" />,
      title: 'Sales Discount Calculator',
      description: 'Calculate final prices after discounts and taxes. Compare multiple discount scenarios to find the best deals.',
      features: [
        'Single Calculation: Price after discount and tax',
        'Compare Discounts: Side-by-side comparison',
        'Quick Actions: Common discount percentages',
        'Tax Calculation: Accurate final price with tax'
      ],
      useCases: [
        'Shopping and price comparisons',
        'Business pricing strategies',
        'Sale event planning',
        'Budget planning and analysis'
      ]
    }
  ];

  const quickStartSteps = [
    {
      step: 1,
      title: 'Choose Your Tool',
      description: 'Select either the Percentage Calculator or Sales Discount Calculator from the home page.'
    },
    {
      step: 2,
      title: 'Enter Your Values',
      description: 'Input the numbers you want to calculate. The interface will guide you through the required fields.'
    },
    {
      step: 3,
      title: 'Get Results',
      description: 'Click calculate to get instant results. Your calculation will be automatically saved to history.'
    },
    {
      step: 4,
      title: 'Manage History',
      description: 'View, search, and export your calculation history from the History page.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">About ToolMatic</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your comprehensive calculation toolkit for percentages and sales discounts. 
            Built with privacy, speed, and simplicity in mind.
          </p>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Why Choose ToolMatic?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition-shadow">
                <div className="text-blue-600 mb-4 flex justify-center">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tools Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Our Tools</h2>
          <div className="space-y-12">
            {tools.map((tool, index) => (
              <div key={index} className="card">
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 bg-gray-50 rounded-lg flex-center">
                      {tool.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{tool.title}</h3>
                    <p className="text-gray-600 mb-6">{tool.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3">Features</h4>
                        <ul className="space-y-2">
                          {tool.features.map((feature, featureIndex) => (
                            <li key={featureIndex} className="flex items-start">
                              <div className="list-item-bullet"></div>
                              <span className="text-gray-600">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3">Use Cases</h4>
                        <ul className="space-y-2">
                          {tool.useCases.map((useCase, useCaseIndex) => (
                            <li key={useCaseIndex} className="flex items-start">
                              <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                              <span className="text-gray-600">{useCase}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Start Guide */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Quick Start Guide</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickStartSteps.map((step, index) => (
              <div key={index} className="card text-center">
                <div className="icon-circle bg-blue-600 text-white text-xl font-bold mx-auto mb-4">
                  {step.step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="mb-16">
          <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <div className="text-center">
              <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Privacy & Security</h2>
              <p className="text-gray-600 max-w-3xl mx-auto mb-6">
                Your privacy is our priority. ToolMatic performs all calculations locally in your browser. 
                No data is sent to external servers, and your calculation history is stored only on your device. 
                You have full control over your data with options to export or clear your history at any time.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="flex-start-top">
                  <div className="list-item-bullet"></div>
                  <span className="text-gray-600">No data collection or tracking</span>
                </div>
                <div className="flex-start-top">
                  <div className="list-item-bullet"></div>
                  <span className="text-gray-600">Local storage only</span>
                </div>
                <div className="flex-start-top">
                  <div className="list-item-bullet"></div>
                  <span className="text-gray-600">Full data control</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Technical Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Frontend Technology</h3>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">React 18 with TypeScript</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">Tailwind CSS for styling</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">Vite for fast development</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">React Router for navigation</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">Lucide React for icons</span>
                </li>
              </ul>
            </div>
            <div className="card">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Backend Technology</h3>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">ASP.NET Core 8.0</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">RESTful API design</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">Swagger/OpenAPI documentation</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">Input validation & error handling</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  <span className="text-gray-600">CORS enabled for frontend</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div className="card bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
            <p className="text-gray-600 mb-6">
              Start calculating with our powerful and easy-to-use tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/percentage" className="btn btn-primary">
                <Percent className="w-4 h-4 mr-2" />
                Percentage Calculator
              </a>
              <a href="/sales" className="btn btn-secondary">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Sales Calculator
              </a>
              <a href="/history" className="btn btn-outline">
                <History className="w-4 h-4 mr-2" />
                View History
              </a>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <p className="text-gray-500 flex items-center justify-center">
            Made with <Heart className="w-4 h-4 mx-1 text-red-500" /> for better calculations
          </p>
        </div>
      </div>
    </div>
  );
});

AboutPage.displayName = 'AboutPage';

export default AboutPage;