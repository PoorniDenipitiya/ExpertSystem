(deftemplate plant
    (slot name (type SYMBOL))
    (slot scientific-name (type STRING))
    (slot water-frequency (type SYMBOL) (allowed-values daily twice-weekly weekly bi-weekly monthly))
    (slot light-requirement (type SYMBOL) (allowed-values low-light medium-light bright-indirect full-sun))
    (slot humidity-preference (type SYMBOL) (allowed-values low moderate high))
    (slot temperature-preference (type SYMBOL) (allowed-values cool moderate warm))
    (slot toxic-to-pets (type SYMBOL) (allowed-values yes no))
    (slot native-habitat (type SYMBOL) (allowed-values tropical desert temperate rainforest)))

(deftemplate home-environment
    (slot room-type (type SYMBOL) (allowed-values bathroom kitchen living-room bedroom office basement))
    (slot window-direction (type SYMBOL) (allowed-values north south east west no-window))
    (slot window-distance (type SYMBOL) (allowed-values at-window near-window across-room))
    (slot humidity-feel (type SYMBOL) (allowed-values dry normal humid very-humid))
    (slot temperature-feel (type SYMBOL) (allowed-values cold cool comfortable warm hot))
    (slot has-pets (type SYMBOL) (allowed-values yes no))
    (slot season (type SYMBOL) (allowed-values spring summer autumn winter))
    (slot heating-cooling (type SYMBOL) (allowed-values ac-running heater-running natural)))

(deftemplate symptom
    (slot type (type SYMBOL))
    (slot severity (type SYMBOL) (allowed-values mild moderate severe))
    (slot duration (type SYMBOL) (allowed-values recent ongoing chronic)))

(deftemplate problem-indicator
    (slot issue (type SYMBOL))
    (slot confidence (type SYMBOL) (allowed-values low medium high)))

(deftemplate environmental-factor
    (slot factor-type (type SYMBOL))
    (slot status (type SYMBOL) (allowed-values poor adequate good excellent)))

(deftemplate care-recommendation
    (slot action (type STRING))
    (slot priority (type SYMBOL) (allowed-values low medium high critical))
    (slot reason (type STRING)))

;; STEP 1: Infer actual light level from room characteristics
(defrule infer-full-sun-light
    (declare (salience 200))
    (home-environment (window-direction south|west) (window-distance at-window))
    (not (environmental-factor (factor-type light-level)))
    =>
    (assert (environmental-factor (factor-type light-level) (status excellent)))
    (printout output "INFERENCE: Room provides FULL SUN (south/west window, close)" crlf))

(defrule infer-bright-indirect-light
    (declare (salience 200))
    (home-environment (window-direction east|south|west) (window-distance near-window))
    (not (environmental-factor (factor-type light-level)))
    =>
    (assert (environmental-factor (factor-type light-level) (status good)))
    (printout output "INFERENCE: Room provides BRIGHT INDIRECT light (near window)" crlf))

(defrule infer-medium-light
    (declare (salience 200))
    (home-environment (window-direction ?) (window-distance across-room))
    (not (environmental-factor (factor-type light-level)))
    =>
    (assert (environmental-factor (factor-type light-level) (status adequate)))
    (printout output "INFERENCE: Room provides MEDIUM light (across from window)" crlf))

(defrule infer-low-light
    (declare (salience 200))
    (home-environment (window-direction north|no-window))
    (not (environmental-factor (factor-type light-level)))
    =>
    (assert (environmental-factor (factor-type light-level) (status poor)))
    (printout output "INFERENCE: Room provides LOW light (north window or no window)" crlf))

;; STEP 2: Infer humidity level from room type and feeling
(defrule infer-high-humidity-bathroom
    (declare (salience 195))
    (home-environment (room-type bathroom))
    (not (environmental-factor (factor-type humidity-level)))
    =>
    (assert (environmental-factor (factor-type humidity-level) (status excellent)))
    (printout output "INFERENCE: HIGH humidity (bathroom naturally humid)" crlf))

(defrule infer-moderate-humidity-kitchen
    (declare (salience 195))
    (home-environment (room-type kitchen))
    (not (environmental-factor (factor-type humidity-level)))
    =>
    (assert (environmental-factor (factor-type humidity-level) (status good)))
    (printout output "INFERENCE: MODERATE-HIGH humidity (kitchen cooking moisture)" crlf))

(defrule infer-humidity-from-feeling
    (declare (salience 195))
    (home-environment (humidity-feel ?feel))
    (not (environmental-factor (factor-type humidity-level)))
    =>
    (if (or (eq ?feel very-humid) (eq ?feel humid))
        then (assert (environmental-factor (factor-type humidity-level) (status good)))
             (printout output "INFERENCE: GOOD humidity (air feels humid)" crlf)
        else (if (eq ?feel normal)
                 then (assert (environmental-factor (factor-type humidity-level) (status adequate)))
                      (printout output "INFERENCE: ADEQUATE humidity (air feels normal)" crlf)
                 else (assert (environmental-factor (factor-type humidity-level) (status poor)))
                      (printout output "INFERENCE: LOW humidity (air feels dry)" crlf))))

;; STEP 3: Infer temperature appropriateness
(defrule infer-temperature-status
    (declare (salience 190))
    (home-environment (temperature-feel ?feel))
    (not (environmental-factor (factor-type temperature)))
    =>
    (if (or (eq ?feel comfortable) (eq ?feel warm))
        then (assert (environmental-factor (factor-type temperature) (status good)))
             (printout output "INFERENCE: Temperature is COMFORTABLE for plants" crlf)
        else (if (or (eq ?feel cold) (eq ?feel cool))
                 then (assert (environmental-factor (factor-type temperature) (status poor)))
                      (printout output "INFERENCE: Temperature is TOO COLD for tropical plants" crlf)
                 else (assert (environmental-factor (factor-type temperature) (status adequate)))
                      (printout output "INFERENCE: Temperature is HOT (watch watering)" crlf))))

;; STEP 4: Chain reasoning for problem diagnosis 
;; If yellow leaves + dry soil → underwatering → increase frequency
(defrule diagnose-underwatering-chain
    (declare (salience 185))
    (symptom (type yellowleaves))
    (symptom (type drooping))
    (not (problem-indicator (issue underwatering)))
    =>
    (assert (problem-indicator (issue underwatering) (confidence high)))
    (printout output "REASONING: yellowleaves + drooping → UNDERWATERING diagnosis" crlf))

;; If yellow leaves + soggy feel → overwatering → reduce frequency
(defrule diagnose-overwatering-chain
    (declare (salience 185))
    (symptom (type yellowleaves))
    (symptom (type mushystems))
    (not (problem-indicator (issue overwatering)))
    =>
    (assert (problem-indicator (issue overwatering) (confidence high)))
    (printout output "REASONING: yellowleaves + mushystems → OVERWATERING diagnosis" crlf))

;; If overwatering + ongoing → root rot risk → repot needed
(defrule infer-root-rot-from-overwatering
    (declare (salience 180))
    (problem-indicator (issue overwatering) (confidence high))
    (symptom (duration ongoing|chronic))
    =>
    (assert (problem-indicator (issue root-rot) (confidence medium)))
    (printout output "REASONING: overwatering + ongoing duration → ROOT ROT risk" crlf))

;; If brown tips + low humidity → dry air damage → humidifier needed
(defrule diagnose-humidity-problem-chain
    (declare (salience 185))
    (symptom (type browntips))
    (environmental-factor (factor-type humidity-level) (status poor))
    =>
    (assert (problem-indicator (issue low-humidity-damage) (confidence high)))
    (printout output "REASONING: browntips + low-humidity → DRY AIR damage" crlf))

;; STEP 5: Infer if plant is in wrong location (multi-step)
(defrule infer-light-mismatch
    (declare (salience 175))
    (plant (name ?name) (light-requirement ?required))
    (environmental-factor (factor-type light-level) (status ?actual))
    (test (or 
        (and (eq ?required bright-indirect) (eq ?actual poor))
        (and (eq ?required full-sun) (or (eq ?actual poor) (eq ?actual adequate)))
        (and (eq ?required low-light) (eq ?actual excellent))))
    =>
    (assert (problem-indicator (issue light-mismatch) (confidence high)))
    (printout output "REASONING: plant-needs[" ?required "] + room-provides[" ?actual "] → LIGHT MISMATCH" crlf))

(defrule infer-humidity-mismatch
    (declare (salience 175))
    (plant (name ?name) (humidity-preference high))
    (environmental-factor (factor-type humidity-level) (status poor|adequate))
    =>
    (assert (problem-indicator (issue humidity-mismatch) (confidence high)))
    (printout output "REASONING: high-humidity-plant + dry-room → HUMIDITY MISMATCH" crlf))

;; ============================================
;; ACTION RULES - Based on Inferred Problems
;; ============================================

(defrule recommend-relocate-for-light
    (declare (salience 150))
    (problem-indicator (issue light-mismatch) (confidence high))
    (plant (name ?name) (light-requirement ?req))
    =>
    (printout output crlf)
    (printout output "⚠️ ACTION REQUIRED: Your " ?name " needs different lighting!" crlf)
    (printout output "Plant requires: " ?req crlf)
    (if (eq ?req bright-indirect)
        then (printout output "💡 SOLUTION: Move within 3-5 feet of an east or west-facing window" crlf)
        else (if (eq ?req full-sun)
                 then (printout output "💡 SOLUTION: Place directly at a south-facing window" crlf)
                 else (printout output "💡 SOLUTION: Move away from direct sun, try north-facing room" crlf)))
    (printout output "---" crlf))

(defrule recommend-humidity-solution
    (declare (salience 150))
    (problem-indicator (issue humidity-mismatch|low-humidity-damage) (confidence high))
    (plant (name ?name))
    (home-environment (room-type ?room))
    =>
    (printout output crlf)
    (printout output "⚠️ ACTION REQUIRED: Your " ?name " needs more humidity!" crlf)
    (if (eq ?room bathroom)
        then (printout output "You're in the right room! But may still need extra humidity" crlf)
        else (printout output "BETTER LOCATION: Consider moving to bathroom or kitchen" crlf))
    (printout output "💡 SOLUTIONS:" crlf)
    (printout output "   1. Group plants together (creates micro-climate)" crlf)
    (printout output "   2. Place on pebble tray with water" crlf)
    (printout output "   3. Mist leaves 2-3 times per week" crlf)
    (printout output "   4. Use a humidifier nearby" crlf)
    (printout output "---" crlf))

(defrule recommend-underwatering-fix
    (declare (salience 150))
    (problem-indicator (issue underwatering) (confidence high))
    (plant (name ?name) (water-frequency ?freq))
    =>
    (printout output crlf)
    (printout output "DIAGNOSIS: Your " ?name " is THIRSTY (underwatered)" crlf)
    (printout output "IMMEDIATE ACTION:" crlf)
    (printout output "   1. Water thoroughly until water drains from bottom" crlf)
    (printout output "   2. Let plant soak up water for 15 minutes" crlf)
    (printout output "   3. Drain excess water completely" crlf)
    (printout output "PREVENTION: Normal watering is " ?freq ", but check soil between waterings" crlf)
    (printout output "FINGER TEST: Stick finger 2 inches into soil - if dry, water it!" crlf)
    (printout output "---" crlf))

(defrule recommend-overwatering-fix
    (declare (salience 150))
    (problem-indicator (issue overwatering) (confidence high))
    (plant (name ?name))
    =>
    (printout output crlf)
    (printout output "DIAGNOSIS: Your " ?name " is DROWNING (overwatered)" crlf)
    (printout output "IMMEDIATE ACTION:" crlf)
    (printout output "   1. STOP watering immediately!" crlf)
    (printout output "   2. Check drainage holes - must not be blocked" crlf)
    (printout output "   3. Let soil dry out completely before next watering" crlf)
    (printout output "   4. Remove any standing water from saucer" crlf)
    (printout output "WAIT: Let soil dry for 7-10 days before watering again" crlf)
    (printout output "---" crlf))

(defrule recommend-root-rot-emergency
    (declare (salience 160))
    (problem-indicator (issue root-rot) (confidence medium|high))
    (plant (name ?name))
    =>
    (printout output crlf)
    (printout output "EMERGENCY: Possible ROOT ROT detected!" crlf)
    (printout output "URGENT STEPS:" crlf)
    (printout output "   1. Remove plant from pot immediately" crlf)
    (printout output "   2. Inspect roots - healthy roots are white/tan, rotten are brown/black/mushy" crlf)
    (printout output "   3. Cut away ALL rotten roots with sterile scissors" crlf)
    (printout output "   4. Repot in fresh, well-draining soil" crlf)
    (printout output "   5. Use pot with drainage holes" crlf)
    (printout output "   6. Don't water for 1 week to let roots recover" crlf)
    (printout output "ROOT ROT IS SERIOUS: Act within 24-48 hours to save your plant!" crlf)
    (printout output "---" crlf))

;; ============================================
;; SAFETY AND SEASONAL RULES
;; ============================================

(defrule pet-safety-critical-warning
    (declare (salience 170))
    (plant (name ?name) (toxic-to-pets yes))
    (home-environment (has-pets yes))
    =>
    (printout output crlf)
    (printout output "PET SAFETY ALERT: " ?name " is TOXIC to cats and dogs!" crlf)
    (printout output "SYMPTOMS if ingested: vomiting, drooling, difficulty swallowing" crlf)
    (printout output "EMERGENCY: Contact vet immediately if pet shows symptoms" crlf)
    (printout output "PREVENTION:" crlf)
    (printout output "   - Place on high shelf (above 6 feet)" crlf)
    (printout output "   - Use hanging planter" crlf)
    (printout output "   - Keep in room pets cannot access" crlf)
    (printout output "   - Consider non-toxic alternatives (spider plant, fern)" crlf)
    (printout output "---" crlf))

(defrule seasonal-winter-adjustment
    (declare (salience 140))
    (home-environment (season winter))
    (plant (name ?name) (native-habitat tropical|rainforest))
    =>
    (printout output crlf)
    (printout output "WINTER CARE ADJUSTMENT for " ?name crlf)
    (printout output "DORMANCY PERIOD: Plant grows slowly in winter" crlf)
    (printout output "REDUCE WATERING: by 30-50% (soil dries slower)" crlf)
    (printout output "WATCH TEMPERATURE: Keep away from cold windows and drafts" crlf)
    (printout output "NO FERTILIZING: Wait until spring to resume feeding" crlf)
    (printout output "---" crlf))

(defrule seasonal-summer-adjustment
    (declare (salience 140))
    (home-environment (season summer) (heating-cooling ac-running))
    (plant (name ?name))
    =>
    (printout output crlf)
    (printout output "SUMMER CARE ADJUSTMENT for " ?name crlf)
    (printout output "ACTIVE GROWTH: Plant is in peak growing season" crlf)
    (printout output "CHECK WATER MORE: Soil dries faster in hot weather" crlf)
    (printout output "AC WARNING: Air conditioning reduces humidity - mist more often" crlf)
    (printout output "FERTILIZE: Every 2-4 weeks during growing season" crlf)
    (printout output "---" crlf))

;; ============================================
;; GENERAL CARE SUMMARY
;; ============================================

(defrule provide-care-summary
    (declare (salience 100))
    (plant (name ?name) 
           (scientific-name ?sci)
           (water-frequency ?water)
           (light-requirement ?light)
           (humidity-preference ?hum)
           (native-habitat ?habitat))
    =>
    (printout output crlf)
    (printout output "========================================" crlf)
    (printout output "CARE GUIDE: " (upcase ?name) crlf)
    (printout output "========================================" crlf)
    (printout output "Scientific: " ?sci crlf)
    (printout output "Native to: " ?habitat " regions" crlf)
    (printout output "Water: " ?water crlf)
    (printout output "Light: " ?light crlf)
    (printout output "Humidity: " ?hum crlf)
    (printout output "========================================" crlf))

;; Rule for perfect match
(defrule environment-perfect-match
    (declare (salience 130))
    (environmental-factor (factor-type light-level) (status good|excellent))
    (environmental-factor (factor-type humidity-level) (status good|excellent))
    (environmental-factor (factor-type temperature) (status good))
    (not (problem-indicator))
    (plant (name ?name))
    =>
    (printout output crlf)
    (printout output "EXCELLENT NEWS!" crlf)
    (printout output "Your " ?name " is in a PERFECT environment!" crlf)
    (printout output "All conditions match plant requirements. Keep up the great care!" crlf)
    (printout output "---" crlf))