import React, { useState } from 'react';
import { Leaf, Droplets, Sun, ThermometerSun, Wind, AlertTriangle, CheckCircle, Info, Sprout, Calendar, Bug, Home, MapPin } from 'lucide-react';
import aloevera from './assets/plants/aloevera.jpeg';
import calathea from './assets/plants/calathea.jpeg';
import dracaena from './assets/plants/dracaena.jpg';
import fern from './assets/plants/fern.jpg';
import jadePlant from './assets/plants/jadePlant.jpeg';
import monstera from './assets/plants/monstera.jpg';
import orchid from './assets/plants/orchid.jpeg';
import peaceLily from './assets/plants/peaceLily.jpg';  
import philodendron from './assets/plants/philodendron.jpg';
import pothos from './assets/plants/pothos.jpg';
import rubberPlant from './assets/plants/rubberPlant.jpeg';
import snakePlant from './assets/plants/snakePlant.jpg';
import spiderPlant from './assets/plants/spiderPlant.jpg';
import zzPlant from './assets/plants/zzPlant.jpeg';

function App() {
  const [currentStep, setCurrentStep] = useState('select-plant');
  const [selectedPlant, setSelectedPlant] = useState('');
  const [environment, setEnvironment] = useState({
    roomType: 'living-room',
    windowDirection: 'east',
    windowDistance: 'near-window',
    humidityFeel: 'normal',
    temperatureFeel: 'comfortable',
    hasPets: 'no',
    season: 'spring',
    heatingCooling: 'natural'
  });
  const [symptoms, setSymptoms] = useState([]);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const plants = [
    { id: 'pothos', name: 'Pothos', image: pothos, difficulty: 'Beginner', description: 'Perfect for beginners' },
    { id: 'snakeplant', name: 'Snake Plant', image: snakePlant, difficulty: 'Beginner', description: 'Very low maintenance' },
    { id: 'monstera', name: 'Monstera', image: monstera, difficulty: 'Intermediate', description: 'Tropical beauty' },
    { id: 'peacelily', name: 'Peace Lily', image: peaceLily, difficulty: 'Intermediate', description: 'Beautiful flowers' },
    { id: 'spiderplant', name: 'Spider Plant', image: spiderPlant, difficulty: 'Beginner', description: 'Air purifying' },
    { id: 'zzplant', name: 'ZZ Plant', image: zzPlant, difficulty: 'Beginner', description: 'Tolerates neglect' },
    { id: 'rubberplant', name: 'Rubber Plant', image: rubberPlant, difficulty: 'Intermediate', description: 'Bold leaves' },
    { id: 'philodendron', name: 'Philodendron', image: philodendron, difficulty: 'Intermediate', description: 'Fast growing' },
    { id: 'calathea', name: 'Calathea', image: calathea, difficulty: 'Advanced', description: 'Stunning patterns' },
    { id: 'fern', name: 'Fern', image: fern, difficulty: 'Advanced', description: 'Loves humidity' },
    { id: 'aloevera', name: 'Aloe Vera', image: aloevera, difficulty: 'Beginner', description: 'Medicinal succulent' },
    { id: 'jadeplant', name: 'Jade Plant', image: jadePlant, difficulty: 'Beginner', description: 'Lucky plant' },
    { id: 'orchid', name: 'Orchid', image: orchid, difficulty: 'Advanced', description: 'Elegant bloomer' },
    { id: 'dracaena', name: 'Dracaena', image: dracaena, difficulty: 'Beginner', description: 'Tall and elegant' }
  ];

  const availableSymptoms = [
    { id: 'yellowleaves', name: 'Yellow Leaves', description: 'Leaves turning yellow' },
    { id: 'browntips', name: 'Brown Leaf Tips', description: 'Edges turning brown' },
    { id: 'drooping', name: 'Drooping/Wilting', description: 'Leaves hanging down' },
    { id: 'mushystems', name: 'Mushy Stems', description: 'Soft, squishy stems' },
    { id: 'pests', name: 'Pests/Bugs', description: 'Insects on plant' },
    { id: 'slowgrowth', name: 'Slow/No Growth', description: 'Not growing' }
  ];

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/complete-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plantName: selectedPlant,
          roomType: environment.roomType,
          windowDirection: environment.windowDirection,
          windowDistance: environment.windowDistance,
          humidityFeel: environment.humidityFeel,
          temperatureFeel: environment.temperatureFeel,
          hasPets: environment.hasPets,
          season: environment.season,
          heatingCooling: environment.heatingCooling,
          symptoms: symptoms.length > 0 ? symptoms : []
        })
      });
      const data = await response.json();
      setResult(data.result);
      setCurrentStep('results');
    } catch (error) {
      setResult('Error connecting to expert system. Please ensure the backend is running on port 5000.');
    }
    setLoading(false);
  };

  const toggleSymptom = (symptomId) => {
    setSymptoms(prev => 
      prev.includes(symptomId) 
        ? prev.filter(s => s !== symptomId)
        : [...prev, symptomId]
    );
  };

  const resetAll = () => {
    setCurrentStep('select-plant');
    setSelectedPlant('');
    setEnvironment({
      roomType: 'living-room',
      windowDirection: 'east',
      windowDistance: 'near-window',
      humidityFeel: 'normal',
      temperatureFeel: 'comfortable',
      hasPets: 'no',
      season: 'spring',
      heatingCooling: 'natural'
    });
    setSymptoms([]);
    setResult('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sprout className="w-12 h-12 text-emerald-600" />
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Smart Indoor Plant Care
            </h1>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center items-center gap-2 sm:gap-4 mb-8 overflow-x-auto">
          <div className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap ${
            currentStep === 'select-plant' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-500'
          }`}>
            <Leaf className="w-5 h-5" />
            <span className="font-medium text-sm sm:text-base">Plant</span>
          </div>
          <div className="w-4 sm:w-8 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap ${
            currentStep === 'environment' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-500'
          }`}>
            <Home className="w-5 h-5" />
            <span className="font-medium text-sm sm:text-base">Home</span>
          </div>
          <div className="w-4 sm:w-8 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap ${
            currentStep === 'symptoms' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-500'
          }`}>
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium text-sm sm:text-base">Issues</span>
          </div>
          <div className="w-4 sm:w-8 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap ${
            currentStep === 'results' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-500'
          }`}>
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium text-sm sm:text-base">Advice</span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 backdrop-blur-sm bg-opacity-90">
          
          {/* Step 1: Plant Selection */}
          {currentStep === 'select-plant' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Leaf className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
                Choose Your Indoor Plant
              </h2>
              <p className="text-gray-600 mb-6">Select the plant you want care advice for</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {plants.map(plant => (
                  <button
                    key={plant.id}
                    onClick={() => setSelectedPlant(plant.id)}
                    className={`p-4 rounded-xl border-2 transition-all hover:scale-105 ${
                      selectedPlant === plant.id
                        ? 'border-emerald-500 bg-emerald-50 shadow-lg'
                        : 'border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                      <div className="w-full h-32 mb-2 overflow-hidden rounded-lg">
                      <img 
                        src={plant.image} 
                        alt={plant.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="font-semibold text-xs sm:text-sm text-gray-800">{plant.name}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentStep('environment')}
                disabled={!selectedPlant}
                className="mt-8 w-full bg-emerald-500 text-white py-4 rounded-xl font-semibold text-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Describe Your Home →
              </button>
            </div>
          )}

          {/* Step 2: Environment Input */}
          {currentStep === 'environment' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Home className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
                Tell Us About Your Home
              </h2>
              <p className="text-gray-600 mb-6">No measurements needed - just describe what you observe!</p>

              <div className="space-y-6">
                {/* Room Type */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500" />
                    Which room is your plant in?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { value: 'living-room', label: 'Living Room' },
                      { value: 'bedroom', label: 'Bedroom' },
                      { value: 'bathroom', label: 'Bathroom' },
                      { value: 'kitchen', label: 'Kitchen' },
                      { value: 'office', label: 'Office' },
                      { value: 'basement', label: 'Basement' }
                    ].map(room => (
                      <button
                        key={room.value}
                        onClick={() => setEnvironment({...environment, roomType: room.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.roomType === room.value
                            ? 'bg-purple-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-purple-100'
                        }`}
                      >
                        {room.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Window Direction */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                    Which direction does your window face?
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {[
                      { value: 'north', label: 'North' },
                      { value: 'south', label: 'South' },
                      { value: 'east', label: 'East' },
                      { value: 'west', label: 'West' },
                      { value: 'no-window', label: 'No Window' }
                    ].map(dir => (
                      <button
                        key={dir.value}
                        onClick={() => setEnvironment({...environment, windowDirection: dir.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.windowDirection === dir.value
                            ? 'bg-orange-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-orange-100'
                        }`}
                      >
                        {dir.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance from Window */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                    How far is the plant from the window?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'at-window', label: 'Right at window' },
                      { value: 'near-window', label: '3-5 feet away' },
                      { value: 'across-room', label: 'Across the room' }
                    ].map(dist => (
                      <button
                        key={dist.value}
                        onClick={() => setEnvironment({...environment, windowDistance: dist.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.windowDistance === dist.value
                            ? 'bg-blue-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-blue-100'
                        }`}
                      >
                        {dist.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Humidity Feel */}
                <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <Droplets className="w-5 h-5 sm:w-6 sm:h-6 text-teal-500" />
                    How does the air feel?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { value: 'dry', label: 'Dry/Static' },
                      { value: 'normal', label: 'Normal' },
                      { value: 'humid', label: 'Humid' },
                      { value: 'very-humid', label: 'Very Humid' }
                    ].map(feel => (
                      <button
                        key={feel.value}
                        onClick={() => setEnvironment({...environment, humidityFeel: feel.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.humidityFeel === feel.value
                            ? 'bg-teal-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-teal-100'
                        }`}
                      >
                        {feel.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Temperature Feel */}
                <div className="bg-gradient-to-r from-red-50 to-pink-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <ThermometerSun className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
                    How does the temperature feel?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { value: 'cold', label: 'Cold' },
                      { value: 'cool', label: 'Cool' },
                      { value: 'comfortable', label: 'Comfortable' },
                      { value: 'warm', label: 'Warm' },
                      { value: 'hot', label: 'Hot' }
                    ].map(temp => (
                      <button
                        key={temp.value}
                        onClick={() => setEnvironment({...environment, temperatureFeel: temp.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.temperatureFeel === temp.value
                            ? 'bg-red-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-red-100'
                        }`}
                      >
                        {temp.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Season */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                    Current Season
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { value: 'spring', label: 'Spring', info: 'Late February → April'},
                      { value: 'summer', label: 'Summer', info: 'May → August'},
                      { value: 'autumn', label: 'Autumn', info: 'September → November'},
                      { value: 'winter', label: 'Winter', info: 'December → January'}
                    ].map(season => (
                      <button
                        key={season.value}
                        onClick={() => setEnvironment({...environment, season: season.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.season === season.value
                            ? 'bg-green-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-green-100'
                        }`}
                      >
                        {season.label}
                        <span className="block text-[10px] sm:text-xs text-gray-600">{season.info}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Heating/Cooling */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    <Wind className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500" />
                    Are you using heating or AC?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'natural', label: 'Natural' },
                      { value: 'ac-running', label: 'AC On' },
                      { value: 'heater-running', label: 'Heater On' }
                    ].map(hvac => (
                      <button
                        key={hvac.value}
                        onClick={() => setEnvironment({...environment, heatingCooling: hvac.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.heatingCooling === hvac.value
                            ? 'bg-indigo-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-indigo-100'
                        }`}
                      >
                        {hvac.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pets */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-5 sm:p-6 rounded-xl">
                  <label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-gray-800 mb-3">
                    Do you have pets (cats or dogs)?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'yes', label: 'Yes, I have pets' },
                      { value: 'no', label: 'No pets' }
                    ].map(option => (
                      <button
                        key={option.value}
                        onClick={() => setEnvironment({...environment, hasPets: option.value})}
                        className={`py-2 sm:py-3 px-2 sm:px-4 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                          environment.hasPets === option.value
                            ? 'bg-amber-500 text-white shadow-lg'
                            : 'bg-white text-gray-700 hover:bg-amber-100'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setCurrentStep('select-plant')}
                  className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-xl font-semibold text-base sm:text-lg hover:bg-gray-300 transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setCurrentStep('symptoms')}
                  className="flex-1 bg-emerald-500 text-white py-4 rounded-xl font-semibold text-base sm:text-lg hover:bg-emerald-600 transition-colors"
                >
                  Next: Check for Issues →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Symptoms */}
          {currentStep === 'symptoms' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Bug className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
                Is Your Plant Showing Any Problems?
              </h2>
              <p className="text-gray-600 mb-6">Select any issues you notice (optional - skip if healthy!)</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {availableSymptoms.map(symptom => (
                  <button
                    key={symptom.id}
                    onClick={() => toggleSymptom(symptom.id)}
                    className={`p-5 sm:p-6 rounded-xl border-2 transition-all text-left ${
                      symptoms.includes(symptom.id)
                        ? 'border-emerald-500 bg-emerald-50 shadow-lg'
                        : 'border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl sm:text-3xl">{symptom.icon}</span>
                      <div className="flex-1">
                        <span className="font-semibold text-base sm:text-lg text-gray-800 block">{symptom.name}</span>
                        <span className="text-xs sm:text-sm text-gray-600">{symptom.description}</span>
                      </div>
                      {symptoms.includes(symptom.id) && (
                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentStep('environment')}
                  className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-xl font-semibold text-base sm:text-lg hover:bg-gray-300 transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="flex-1 bg-emerald-500 text-white py-4 rounded-xl font-semibold text-base sm:text-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>Get Expert Advice</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Results */}
          {currentStep === 'results' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <CheckCircle className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
                Expert System Analysis
              </h2>
              
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 sm:p-6 rounded-xl border-2 border-emerald-200 mb-6 max-h-96 overflow-y-auto">
                <div className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-gray-800 leading-relaxed">
                  {result || 'No results available'}
                </div>
              </div>

              <button
                onClick={resetAll}
                className="w-full bg-emerald-500 text-white py-4 rounded-xl font-semibold text-base sm:text-lg hover:bg-emerald-600 transition-colors"
              >
                🔄 Analyze Another Plant
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600 text-sm">
          <p className="flex items-center justify-center gap-2 flex-wrap">
            <Sprout className="w-4 h-4" />
            <span>Powered by CLIPS</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;