import React from 'react';
import { useParams } from 'react-router-dom';
import { FiCheck, FiX, FiAlertCircle } from 'react-icons/fi';
import './DisasterDetail.css';

const DisasterDetail = () => {
  const { type } = useParams();

  const disasterData = {
    earthquake: {
      name: 'Earthquake',
      icon: '🌍',
      videoId: 'HaEmIakO7f4',
      what: 'An earthquake is the shaking of the surface of the Earth resulting from a sudden release of energy in the Earth\'s lithosphere that creates seismic waves.',
      causes: [
        'Tectonic plate movements',
        'Volcanic activity',
        'Underground explosions',
        'Mining activities'
      ],
      dos: [
        'Drop, Cover, and Hold On during shaking',
        'Stay away from windows, glass, and heavy objects',
        'If outdoors, move to an open area away from buildings',
        'If in a vehicle, stop and stay inside',
        'Have an emergency kit ready',
        'Secure heavy furniture to walls',
        'Practice earthquake drills regularly'
      ],
      donts: [
        'Do not run outside during shaking',
        'Do not use elevators',
        'Do not stand under doorways (not safer than other areas)',
        'Do not panic or rush',
        'Do not use matches or lighters (gas leaks possible)',
        'Do not re-enter damaged buildings'
      ],
      before: [
        'Create an emergency plan with your family',
        'Prepare an emergency kit with food, water, and supplies',
        'Secure heavy furniture and appliances',
        'Identify safe spots in each room',
        'Learn how to turn off gas, water, and electricity',
        'Keep important documents in a safe place'
      ],
      during: [
        'Drop to the ground immediately',
        'Take cover under a sturdy table or desk',
        'Hold on until shaking stops',
        'If no cover, protect your head and neck with your arms',
        'Stay away from windows and glass',
        'Do not move until shaking completely stops'
      ],
      after: [
        'Check yourself and others for injuries',
        'Check for gas leaks and turn off if safe',
        'Listen to emergency broadcasts',
        'Be prepared for aftershocks',
        'Inspect your home for damage',
        'Help neighbors if safe to do so',
        'Avoid damaged areas'
      ]
    },
    flood: {
      name: 'Flood',
      icon: '🌊',
      what: 'A flood is an overflow of water that submerges land that is usually dry. Floods can occur due to heavy rainfall, river overflow, or coastal storm surges.',
      causes: [
        'Heavy rainfall',
        'River overflow',
        'Dam or levee failure',
        'Storm surge from hurricanes',
        'Rapid snowmelt',
        'Urbanization reducing natural drainage'
      ],
      dos: [
        'Move to higher ground immediately',
        'Follow evacuation orders',
        'Turn off electricity at main switch',
        'Avoid walking or driving through floodwater',
        'Listen to weather updates',
        'Keep emergency supplies ready',
        'Secure important documents'
      ],
      donts: [
        'Do not drive through flooded areas',
        'Do not walk through moving water',
        'Do not touch electrical equipment if wet',
        'Do not return home until authorities say it\'s safe',
        'Do not drink floodwater',
        'Do not ignore evacuation warnings'
      ],
      before: [
        'Know your flood risk area',
        'Create an evacuation plan',
        'Prepare an emergency kit',
        'Elevate electrical appliances',
        'Install check valves in sewer traps',
        'Keep important documents in waterproof containers',
        'Purchase flood insurance'
      ],
      during: [
        'Evacuate immediately if ordered',
        'Move to higher ground',
        'Avoid flood-prone areas',
        'Do not attempt to cross flowing water',
        'Stay informed via radio or TV',
        'Turn off utilities if instructed'
      ],
      after: [
        'Return home only when authorities say it\'s safe',
        'Avoid floodwater (may be contaminated)',
        'Inspect your home for damage',
        'Document damage for insurance',
        'Clean and disinfect everything',
        'Check for structural damage',
        'Be cautious of electrical hazards'
      ]
    },
    cyclone: {
      name: 'Cyclone',
      icon: '🌀',
      what: 'A cyclone is a large-scale air mass that rotates around a strong center of low atmospheric pressure. Cyclones bring strong winds, heavy rain, and storm surges.',
      causes: [
        'Warm ocean waters (above 26.5°C)',
        'Atmospheric instability',
        'Coriolis effect',
        'Low wind shear',
        'Pre-existing weather disturbances'
      ],
      dos: [
        'Stay indoors during the cyclone',
        'Listen to weather updates',
        'Secure outdoor objects',
        'Fill containers with clean water',
        'Keep emergency supplies ready',
        'Follow evacuation orders',
        'Stay away from windows'
      ],
      donts: [
        'Do not go outside during the storm',
        'Do not ignore evacuation warnings',
        'Do not use electrical appliances during power outages',
        'Do not drive unless absolutely necessary',
        'Do not stand near windows or glass doors',
        'Do not go near downed power lines'
      ],
      before: [
        'Monitor weather forecasts',
        'Prepare an emergency kit',
        'Secure or bring indoors all outdoor items',
        'Reinforce windows and doors',
        'Trim trees and remove dead branches',
        'Know your evacuation route',
        'Charge all electronic devices'
      ],
      during: [
        'Stay indoors in the strongest part of the building',
        'Stay away from windows',
        'Listen to battery-powered radio',
        'Do not use candles (fire risk)',
        'Turn off utilities if instructed',
        'Remain calm and wait for the storm to pass'
      ],
      after: [
        'Wait for official all-clear before going outside',
        'Avoid downed power lines',
        'Check for gas leaks',
        'Inspect property for damage',
        'Avoid floodwater',
        'Help neighbors if safe',
        'Listen to authorities for updates'
      ]
    },
    fire: {
      name: 'Fire',
      icon: '🔥',
      what: 'Fire is a rapid oxidation process that produces heat, light, and various reaction products. Fires can be caused by accidents, electrical faults, or natural causes.',
      causes: [
        'Electrical faults',
        'Cooking accidents',
        'Smoking materials',
        'Heating equipment',
        'Arson',
        'Wildfires from lightning or human activity',
        'Chemical reactions'
      ],
      dos: [
        'Call emergency services immediately',
        'Evacuate the building quickly',
        'Use fire extinguisher if safe and trained',
        'Stop, Drop, and Roll if clothes catch fire',
        'Crawl low under smoke',
        'Close doors behind you',
        'Use stairs, not elevators'
      ],
      donts: [
        'Do not use water on electrical or grease fires',
        'Do not re-enter a burning building',
        'Do not hide during a fire',
        'Do not use elevators',
        'Do not open doors if they feel hot',
        'Do not panic or run'
      ],
      before: [
        'Install smoke detectors and test regularly',
        'Have fire extinguishers in key locations',
        'Create and practice a fire escape plan',
        'Keep flammable materials away from heat sources',
        'Maintain electrical systems',
        'Clear vegetation around property',
        'Store important documents safely'
      ],
      during: [
        'Alert others and call 911',
        'Evacuate immediately',
        'Feel doors before opening',
        'Stay low to avoid smoke',
        'Use designated escape routes',
        'Meet at designated meeting point',
        'Do not go back for belongings'
      ],
      after: [
        'Do not re-enter until authorities say it\'s safe',
        'Check for injuries',
        'Contact insurance company',
        'Document damage',
        'Secure the property',
        'Seek temporary shelter if needed',
        'Get professional assessment of damage'
      ]
    },
    pandemic: {
      name: 'Pandemic',
      icon: '🦠',
      what: 'A pandemic is an epidemic of an infectious disease that has spread across a large region, multiple continents, or worldwide, affecting a substantial number of people.',
      causes: [
        'Viral mutations',
        'Increased global travel',
        'Close human-animal contact',
        'Poor sanitation',
        'Antibiotic resistance',
        'Climate change affecting disease vectors'
      ],
      dos: [
        'Wash hands frequently with soap',
        'Wear masks in public spaces',
        'Maintain social distancing',
        'Get vaccinated when available',
        'Stay home if feeling sick',
        'Follow health authority guidelines',
        'Cover coughs and sneezes'
      ],
      donts: [
        'Do not ignore symptoms',
        'Do not share personal items',
        'Do not touch face with unwashed hands',
        'Do not gather in large groups',
        'Do not spread misinformation',
        'Do not hoard medical supplies',
        'Do not ignore quarantine orders'
      ],
      before: [
        'Build emergency supplies',
        'Have a plan for remote work/school',
        'Stay informed about health guidelines',
        'Maintain good hygiene habits',
        'Keep vaccinations up to date',
        'Have telemedicine options ready',
        'Prepare for potential isolation'
      ],
      during: [
        'Follow public health guidelines',
        'Practice good hygiene',
        'Maintain social distancing',
        'Wear appropriate protective equipment',
        'Monitor symptoms',
        'Stay informed from reliable sources',
        'Support vulnerable community members'
      ],
      after: [
        'Continue following health guidelines',
        'Gradually resume normal activities',
        'Monitor for long-term effects',
        'Support mental health recovery',
        'Maintain hygiene practices',
        'Stay updated on booster shots',
        'Learn from the experience'
      ]
    }
  };

  const disaster = disasterData[type] || disasterData.earthquake;

  return (
    <div className="disaster-detail">
      <div className="page-header">
        <div className="container">
          <div className="disaster-header">
            <span className="disaster-icon-large">{disaster.icon}</span>
            <h1>{disaster.name} Preparedness Guide</h1>
          </div>
        </div>
      </div>

      <div className="container">
        {/* What is it */}
        <section className="info-section">
          <h2>What is {disaster.name}?</h2>
          <p className="description">{disaster.what}</p>
        </section>

        {/* Causes */}
        <section className="info-section">
          <h2>Causes</h2>
          <ul className="info-list">
            {disaster.causes.map((cause, index) => (
              <li key={index}>{cause}</li>
            ))}
          </ul>
        </section>

        {/* Do's and Don'ts */}
        <div className="dos-donts-grid">
          <section className="info-section">
            <h2 className="dos-title">
              <FiCheck className="icon" /> Do's
            </h2>
            <ul className="info-list dos-list">
              {disaster.dos.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="info-section">
            <h2 className="donts-title">
              <FiX className="icon" /> Don'ts
            </h2>
            <ul className="info-list donts-list">
              {disaster.donts.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Safety Steps */}
        <section className="info-section">
          <h2>Safety Steps</h2>
          <div className="safety-steps">
            <div className="step-section">
              <h3 className="step-title before">
                <FiAlertCircle className="icon" /> Before
              </h3>
              <ul className="info-list">
                {disaster.before.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="step-section">
              <h3 className="step-title during">
                <FiAlertCircle className="icon" /> During
              </h3>
              <ul className="info-list">
                {disaster.during.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="step-section">
              <h3 className="step-title after">
                <FiAlertCircle className="icon" /> After
              </h3>
              <ul className="info-list">
                {disaster.after.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Infographics and Videos Section */}
        <section className="info-section">
          <h2>Educational Resources</h2>
          <div className="resources-grid">
            <div className="resource-card">
              <h3>Infographics</h3>
              <p>Visual guides and charts for {disaster.name.toLowerCase()} preparedness</p>
              <a
                href="https://www.ready.gov/collection/earthquake-preparedness"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}
              >
                View Infographics
              </a>
            </div>
            <div className="resource-card" style={disaster.videoId ? { padding: 0, overflow: 'hidden', display: 'flex' } : {}}>
              {disaster.videoId ? (
                <iframe
                  width="100%"
                  height="300"
                  src={`https://www.youtube.com/embed/${disaster.videoId}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ display: 'block' }}
                ></iframe>
              ) : (
                <>
                  <h3>Videos</h3>
                  <p>Short educational videos on {disaster.name.toLowerCase()} safety</p>
                  <button className="btn btn-primary">Watch Videos</button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DisasterDetail;


