import { buildState } from '../builder';

export const unionTerritoriesData = [
  buildState('AN', 'Andaman and Nicobar Islands', 'Union Territory', 'Sri Vijaya Puram', [
    ['Andaman and Nicobar Islands', []],
  ]),
  buildState('CH', 'Chandigarh', 'Union Territory', 'Chandigarh', [
    ['Chandigarh', []],
  ]),
  buildState('DH', 'Dadra and Nagar Haveli and Daman and Diu', 'Union Territory', 'Daman', [
    ['Dadra and Nagar Haveli (ST)', []],
    ['Daman and Diu', []],
  ]),
  buildState('DL', 'Delhi (National Capital Territory)', 'Union Territory', 'New Delhi', [
    [
      'Chandni Chowk',
      ['Adarsh Nagar', 'Shalimar Bagh', 'Shakur Basti', 'Tri Nagar', 'Wazirpur', 'Model Town', 'Sadar Bazar', 'Chandni Chowk', 'Matia Mahal', 'Ballimaran'],
    ],
    [
      'North East Delhi',
      ['Burari', 'Timarpur', 'Seemapuri (SC)', 'Rohtas Nagar', 'Seelampur', 'Ghonda', 'Babarpur', 'Gokalpur (SC)', 'Mustafabad', 'Karawal Nagar'],
    ],
    [
      'East Delhi',
      ['Jangpura', 'Okhla', 'Trilokpuri (SC)', 'Kondli (SC)', 'Patparganj', 'Laxmi Nagar', 'Vishwas Nagar', 'Krishna Nagar', 'Gandhi Nagar', 'Shahdara'],
    ],
    [
      'New Delhi',
      ['Karol Bagh (SC)', 'Patel Nagar (SC)', 'Moti Nagar', 'Delhi Cantt', 'Rajinder Nagar', 'New Delhi', 'Kasturba Nagar', 'Malviya Nagar', 'R K Puram', 'Greater Kailash'],
    ],
    [
      'North West Delhi (SC)',
      ['Nerela', 'Badli', 'Rithala', 'Bawana (SC)', 'Mundka', 'Kirari', 'Sultanpur Majra (SC)', 'Nangloi Jat', 'Mangol Puri (SC)', 'Rohini'],
    ],
    [
      'West Delhi',
      ['Madipur (SC)', 'Rajouri Garden', 'Hari Nagar', 'Tilak Nagar', 'Janakpuri', 'Vikaspuri', 'Uttam Nagar', 'Dwarka', 'Matiala', 'Najafgarh'],
    ],
    [
      'South Delhi',
      ['Bijwasan', 'Palam', 'Mehrauli', 'Chhatarpur', 'Deoli (SC)', 'Ambedkar Nagar (SC)', 'Sangam Vihar', 'Kalkaji', 'Tughlakabad', 'Badarpur'],
    ],
  ]),
  buildState('JK', 'Jammu and Kashmir', 'Union Territory', 'Srinagar / Jammu', [
    [
      'Baramulla',
      ['Karnah', 'Trehgam', 'Kupwara', 'Lolab', 'Handwara', 'Langate', 'Sopore', 'Rafiabad', 'Uri', 'Baramulla', 'Gulmarg', 'Wagoora-Kreeri', 'Pattan', 'Sonawari', 'Bandipora', 'Gurez (ST)', 'Budgam', 'Beerwah'],
    ],
    [
      'Srinagar',
      ['Kangan (ST)', 'Ganderbal', 'Hazratbal', 'Khanyar', 'Habba Kadal', 'Lal Chowk', 'Channapora', 'Zadibal', 'Eidgah', 'Central Shalteng', 'Khansahib', 'Chrar-i-Sharief', 'Chadoora', 'Pampore', 'Tral', 'Pulwama', 'Rajpora', 'Shopian'],
    ],
    [
      'Anantnag-Rajouri',
      ['Zainapora', 'D.H. Pora', 'Kulgam', 'Devsar', 'Dooru', 'Kokernag (ST)', 'Anantnag West', 'Anantnag', 'Srigufwara-Bijbehara', 'Shangus-Anantnag East', 'Pahalgam', 'Nowshera', 'Rajouri (ST)', 'Budhal (ST)', 'Thannamandi (ST)', 'Surankote (ST)', 'Poonch Haveli', 'Mendhar (ST)'],
    ],
    [
      'Udhampur',
      ['Inderwal', 'Kishtwar', 'Padder-Nagseni', 'Bhadarwah', 'Doda', 'Doda West', 'Ramban', 'Banihal', 'Udhampur West', 'Udhampur East', 'Chenani', 'Ramnagar (SC)', 'Bani', 'Billawar', 'Basohli', 'Jasrota', 'Kathua (SC)', 'Hiranagar'],
    ],
    [
      'Jammu',
      ['Gulabgarh (ST)', 'Reasi', 'Shri Mata Vaishno Devi', 'Ramgarh (SC)', 'Samba', 'Vijaypur', 'Bishnah (SC)', 'Suchetgarh (SC)', 'R.S. Pura-Jammu South', 'Bahu', 'Jammu East', 'Nagrota', 'Jammu West', 'Jammu North', 'Marh (SC)', 'Akhnoor (SC)', 'Chhamb', 'Kalakote-Sunderbani'],
    ],
  ]),
  buildState('LA', 'Ladakh', 'Union Territory', 'Leh', [
    ['Ladakh', []],
  ]),
  buildState('LD', 'Lakshadweep', 'Union Territory', 'Kavaratti', [
    ['Lakshadweep (ST)', []],
  ]),
  buildState('PY', 'Puducherry', 'Union Territory', 'Puducherry', [
    [
      'Puducherry',
      [
        'Mannadipet', 'Thirubuvanai (SC)', 'Ossudu (SC)', 'Mangalam', 'Villianur', 'Ozhukarai',
        'Kadirkamam', 'Indira Nagar', 'Thattanchavady', 'Kamaraj Nagar', 'Lawspet', 'Kalapet',
        'Muthialpet', 'Raj Bhavan', 'Oupalam', 'Orleampeth', 'Nellithope', 'Mudaliarpet',
        'Ariankuppam', 'Manavely', 'Embalam (SC)', 'Nettapakkam (SC)', 'Bahour', 'Nedungadu (SC)',
        'Thirunallar', 'Karaikal North', 'Karaikal South', 'Neravy T R Pattinam', 'Mahe', 'Yanam',
      ],
    ],
  ]),
];
