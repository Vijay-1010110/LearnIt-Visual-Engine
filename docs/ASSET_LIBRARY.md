# LearnIt Visual Engine — STEM Asset Library Guide

The **LearnIt STEM Asset Library** provides a comprehensive suite of **147+ high-fidelity, resolution-independent vector models and physical apparatus** for physics, mathematics, calculus, chemistry, space science, and engineering visualizations.

Instead of manually assembling raw lines, circles, and polygons, course authors and AI agents can instantiate models declaratively in Scene IR or programmatically in TypeScript with automatic physical bounds calculation, crisp DPR-aware vector rendering, and full theme synchronization.

---

## 1. Quickstart: How to Use Assets

### A. Declarative Scene IR (Shorthand)
In any Scene IR JSON file, simply add the `"asset"` key to an entity:

```json
{
  "id": "car_lead",
  "transform": { "position": [180, 160] },
  "asset": "car"
}
```

Or configure colors, scale, and custom model properties:

```json
{
  "id": "chem_beaker",
  "transform": { "position": [350, 200] },
  "asset": {
    "model": "beaker",
    "color": "#cbd5e1",
    "secondaryColor": "#38bdf8",
    "scale": 1.2,
    "fillLevel": 0.75,
    "liquidOpacity": 0.8
  }
}
```

### B. Declarative Scene IR (Primitive Level)
Assets can also be defined in an entity's `primitives` array:

```json
{
  "id": "rocket_staged",
  "transform": { "position": [400, 180] },
  "primitives": [
    {
      "type": "asset",
      "model": "rocket",
      "color": "#f8fafc",
      "secondaryColor": "#ef4444",
      "scale": 0.9,
      "thrust": true
    }
  ]
}
```

### C. Programmatic TypeScript API (`VisualScene`)
```ts
import { LearnIt } from '@learnit/runtime';

const scene = LearnIt.createVisual('#canvas-container');

// Add a dynamics lab cart
scene.asset('cart', {
  color: '#2563eb',
  secondaryColor: '#f59e0b',
  scale: 1.2,
  label: 'm₁'
}).at(200, 150);

// Add a swinging pendulum
scene.asset('pendulum', {
  color: '#94a3b8',
  secondaryColor: '#f59e0b',
  angle: 0.4,
  length: 80
}).at(500, 100);
```

---

## 2. Complete Model Catalog by Domain (147 Models)

### Domain 1: Base Physical Apparatus (10 Models)
| Model | Primary Aliases | Description | Default Colors | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| **`car`** | `automobile`, `sedan`, `vehicle` | Aerodynamic sedan with wheels, frosted cabin glass, headlights, and taillights. | `#38bdf8` / `#1e293b` | `headlights`, `wheelColor`, `windowColor` |
| **`bicycle`** | `cycle`, `bike` | Diamond frame bicycle with dual spoked wheels, handlebars, pedals, and saddle. | `#38bdf8` / `#94a3b8` | `wireframe: boolean` |
| **`cart`** | `toy`, `lab_cart`, `dynamics_cart` | Physics lab dynamics cart with collision bumpers, wheels, and payload bed. | `#2563eb` / `#f59e0b` | `label: string` (or `mass`) |
| **`rocket`** | `spacecraft`, `missile` | Spacecraft fuselage with ogive nose cone, delta stabilizing fins, nozzle, and window. | `#f1f5f9` / `#ef4444` | `thrust: boolean` |
| **`pendulum`** | `simple_pendulum`, `oscillator` | Ceiling mount with hash lines, rigid rod, equilibrium guide, and reflective bob. | `#94a3b8` / `#f59e0b` | `angle`, `length`, `bobRadius` |
| **`pulley`** | `sheave`, `atwood_pulley` | Bracket with grooved sheave wheel, axle pin, and dual hanging ropes with suspended masses. | `#94a3b8` / `#38bdf8` | `leftHeight`, `rightHeight`, `m1Label` |
| **`spring_mass`** | `spring`, `harmonic_oscillator` | Helical coiled spring anchored to support wall with attached inertial mass block. | `#94a3b8` / `#38bdf8` | `compression`, `coils`, `label` |
| **`beaker`** | `glassware`, `flask`, `fluid_container` | Graduated laboratory glass beaker with etched tick marks, spout lip, and meniscus. | `#94a3b8` / `#38bdf8` | `fillLevel` (0.0 to 1.0), `liquidOpacity` |
| **`battery`** | `dc_source`, `cell`, `power_cell` | DC chemical cell with cathode/anode poles, polarity symbols, and charge bar. | `#334155` / `#10b981` | `chargeLevel` (0.0 to 1.0) |
| **`telescope`** | `refractor`, `optics_tube` | Astronomical refractor telescope on three-point tripod mount with angled tube. | `#e2e8f0` / `#0284c7` | `tiltAngle: number` |

---

### Domain 2: Mathematics & Geometry (20 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`coordinate_grid`** | Cartesian coordinate grid with X/Y axes, arrows, and minor ticks | `#38bdf8` / `#64748b` |
| **`unit_circle`** | Unit circle with radius vector, angle $\theta$ arc, and cosine/sine projections | `#38bdf8` / `#fbbf24` |
| **`balance_scale`** | Dual-pan balance scale comparing algebraic weights and equations | `#38bdf8` / `#f59e0b` |
| **`function_machine`** | Mathematical function machine mapping input $x$ to output $f(x)$ | `#38bdf8` / `#22c55e` |
| **`number_line`** | Horizontal number line with negative/positive tick marks and coordinate point | `#cbd5e1` / `#38bdf8` |
| **`matrix_bracket`** | Square matrix $2 \times 2$ bracket with element grid placeholders | `#38bdf8` / `#94a3b8` |
| **`polynomial_curve`** | Cubic polynomial graph with local maximum, local minimum, and roots | `#38bdf8` / `#f43f5e` |
| **`venn_diagram`** | Two overlapping set circles showing intersection $A \cap B$ | `#38bdf8` / `#ec4899` |
| **`geometric_compass`** | Drafting compass drawing a circular construction arc | `#94a3b8` / `#38bdf8` |
| **`protractor`** | Half-circle degree protractor with radial angle graduation marks | `#38bdf8` / `#0284c7` |
| **`tangent_secant`** | Circle intersecting secant line and touching tangent line | `#38bdf8` / `#fbbf24` |
| **`angle_arc`** | Two intersecting rays forming angle $\theta$ with arc sweep | `#38bdf8` / `#f59e0b` |
| **`parallel_transversal`** | Pair of parallel lines intersected by transversal line showing alternate angles | `#38bdf8` / `#22c55e` |
| **`pythagorean_triangle`** | Right-angle triangle ($3\text{-}4\text{-}5$) with side squares ($a^2 + b^2 = c^2$) | `#38bdf8` / `#f59e0b` |
| **`fraction_circle`** | Pie circle divided into fractional slices showing ratios | `#38bdf8` / `#0284c7` |
| **`clock_face`** | Circular clock face with hour/minute hands demonstrating modular arithmetic | `#38bdf8` / `#fbbf24` |
| **`abacus`** | Traditional counting abacus frame with horizontal rods and sliding beads | `#d97706` / `#fbbf24` |
| **`normal_distribution`** | Bell curve Gaussian distribution with mean $\mu$ and standard deviation $\sigma$ | `#38bdf8` / `#a855f7` |
| **`dice_cube`** | Isometric 6-sided probability die cube with pips | `#ffffff` / `#ef4444` |
| **`fibonacci_spiral`** | Logarithmic golden ratio spiral unwinding across quarter-circle arcs | `#fbbf24` / `#38bdf8` |

---

### Domain 3: Calculus & Mathematical Analysis (15 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`tangent_secant`** | Curve with tangent line at point P and secant line through Q | `#38bdf8` / `#fbbf24` |
| **`riemann_strip`** | Approximating Riemann sum rectangles under continuous curve | `#22c55e` / `#38bdf8` |
| **`differential_triangle`** | Infinitesimal $dx, dy$ right triangle illustrating slope ratio $dy/dx$ | `#f59e0b` / `#38bdf8` |
| **`inflection_marker`** | Cubic curve marking transition from concave-down to concave-up | `#a855f7` / `#38bdf8` |
| **`integral_area`** | Continuous curve with shaded area under curve from $a$ to $b$ | `#38bdf8` / `#10b981` |
| **`gradient_arrow`** | Multivariable contour elevation rings with gradient vector $\nabla f$ | `#ef4444` / `#38bdf8` |
| **`saddle_surface`** | Isometric wireframe saddle surface with minimax equilibrium point | `#f43f5e` / `#38bdf8` |
| **`asymptote_line`** | Rational hyperbola curving towards vertical and horizontal asymptotes | `#fbbf24` / `#38bdf8` |
| **`vector_curl`** | Concentric circular vector streamlines depicting non-zero curl | `#06b6d4` / `#ec4899` |
| **`secant_line`** | Secant line intersecting curve at two points with $\Delta x, \Delta y$ steps | `#f97316` / `#38bdf8` |
| **`curvature_circle`** | Osculating circle nestled against curve apex showing radius of curvature | `#38bdf8` / `#fbbf24` |
| **`taylor_polynomial`** | Base function curve with linear and cubic Taylor approximations | `#10b981` / `#ec4899` |
| **`contour_loop`** | Nested concentric level curves depicting scalar elevation contours | `#38bdf8` / `#22c55e` |
| **`step_function`** | Piecewise step function with jump discontinuities and open/closed circles | `#38bdf8` / `#cbd5e1` |
| **`limit_bracket`** | Epsilon-delta limit interval surrounding point $L$ on function curve | `#eab308` / `#38bdf8` |

---

### Domain 4: Vectors & Linear Algebra (12 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`basis_2d`** | Orthogonal 2D standard basis vectors ($\hat{i}, \hat{j}$) from origin | `#38bdf8` / `#f43f5e` |
| **`basis_3d`** | Isometric 3D coordinate basis vectors for X, Y, and Z axes | `#38bdf8` / `#22c55e` |
| **`vector_projection`** | Vector $\mathbf{u}$ projected orthogonally onto vector $\mathbf{v}$ | `#38bdf8` / `#eab308` |
| **`cross_product_rh`** | Vectors $\mathbf{A}, \mathbf{B}$ spanning a plane with normal vector $\mathbf{A} \times \mathbf{B}$ | `#a855f7` / `#38bdf8` |
| **`dot_product_arc`** | Two vectors originating from origin with angular sweep arc $\theta$ | `#38bdf8` / `#fbbf24` |
| **`vector_parallelogram`** | Parallelogram law of vector addition showing diagonal $\mathbf{R} = \mathbf{A} + \mathbf{B}$ | `#10b981` / `#38bdf8` |
| **`shear_grid`** | Sheared affine coordinate grid showing non-orthogonal basis | `#f59e0b` / `#38bdf8` |
| **`eigenvector_axis`** | Invariant span line where vector $\mathbf{v}$ scales purely by $\lambda$ | `#ec4899` / `#38bdf8` |
| **`null_space_plane`** | Geometric kernel null space where vectors collapse to origin | `#64748b` / `#f43f5e` |
| **`linear_combination`** | Tip-to-tail linear combination $c_1 \mathbf{u} + c_2 \mathbf{v}$ | `#22c55e` / `#38bdf8` |
| **`vector_field_grid`** | $3 \times 3$ grid of uniform vector arrows demonstrating flow direction | `#38bdf8` / `#0ea5e9` |
| **`rotation_matrix_arc`** | Coordinate frame rotated by angle $\theta$ with circular sweep indicator | `#06b6d4` / `#fbbf24` |

---

### Domain 5: Classical Mechanics & Dynamics (16 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`lever_fulcrum`** | First-class balance beam resting on triangular fulcrum with masses | `#38bdf8` / `#fbbf24` |
| **`inclined_plane`** | Incline ramp wedge with sliding block mass and normal force | `#38bdf8` / `#f97316` |
| **`wedge_block`** | Mechanical cutting wedge demonstrating splitting mechanical advantage | `#94a3b8` / `#38bdf8` |
| **`screw_thread`** | Helical screw thread showcasing pitch distance and inclined plane wrap | `#cbd5e1` / `#38bdf8` |
| **`gears`** | Pair of meshed spur cogwheels transferring counter-rotating torque | `#38bdf8` / `#f59e0b` |
| **`wheel_axle`** | Concentric wheel and smaller drum axle for mechanical advantage | `#38bdf8` / `#eab308` |
| **`block_tackle`** | Compound pulley block and tackle system with multi-strand cables | `#38bdf8` / `#fbbf24` |
| **`flywheel`** | Heavy perimeter rim flywheel with rotation velocity indicator | `#38bdf8` / `#06b6d4` |
| **`air_puck`** | Frictionless air hockey puck with velocity vector and bumper | `#ef4444` / `#38bdf8` |
| **`conical_pendulum`** | Pendulum bob tracing horizontal circular orbit with centripetal tension | `#38bdf8` / `#fbbf24` |
| **`double_pendulum`** | Two-link jointed chaotic double pendulum with articulated bobs | `#38bdf8` / `#ec4899` |
| **`centrifugal_governor`** | Rotational speed governor with articulated flyballs and central collar | `#94a3b8` / `#38bdf8` |
| **`cannon`** | Angled artillery barrel for projectile kinematics trajectory | `#475569` / `#38bdf8` |
| **`dynamometer`** | Cylindrical spring dynamometer with calibrated newton scale and hook | `#38bdf8` / `#fbbf24` |
| **`ballistic_pendulum`** | Suspended wooden block measuring bullet speed via inelastic recoil | `#d97706` / `#ef4444` |
| **`gyroscope`** | Precision spinning rotor flywheel on gimbal ring with needle pivot | `#fbbf24` / `#38bdf8` |

---

### Domain 6: Space Science & Astronomy (14 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`sun_star`** | Stellar sun with glowing photosphere core and radial coronal rays | `#f59e0b` / `#fef08a` |
| **`rocky_planet`** | Terrestrial planet with continent landmasses and atmospheric glow | `#38bdf8` / `#10b981` |
| **`gas_giant`** | Banded gas giant planet encircled by an elliptical ring system | `#fbbf24` / `#f97316` |
| **`moon_crater`** | Moon surface crescent peppered with circular impact craters | `#e2e8f0` / `#94a3b8` |
| **`orbit_ellipse`** | Keplerian elliptical orbit with primary focal star and orbiting planet | `#38bdf8` / `#fbbf24` |
| **`satellite_dish`** | Parabolic communications reflector dish focused toward zenith | `#94a3b8` / `#38bdf8` |
| **`space_telescope`** | Orbital space observatory tube with wide solar array wings | `#cbd5e1` / `#38bdf8` |
| **`lunar_lander`** | Apollo lunar module descent stage with landing pads and ascent cabin | `#fbbf24` / `#94a3b8` |
| **`comet`** | Streaking icy comet with luminous dust coma and sweeping ion tail | `#38bdf8` / `#ffffff` |
| **`black_hole`** | Schwarzschild event horizon warped inside a glowing accretion disk | `#f97316` / `#000000` |
| **`space_station`** | Modular space station with pressurized nodes and four solar arrays | `#cbd5e1` / `#38bdf8` |
| **`radio_telescope`** | Steerable parabolic radio astronomy antenna on turntable mount | `#cbd5e1` / `#38bdf8` |
| **`solar_flare`** | Magnetic coronal prominence loop erupting plasma from stellar limb | `#ef4444` / `#fbbf24` |
| **`asteroid`** | Tumbling irregular low-gravity asteroid boulder with impact pits | `#64748b` / `#475569` |

---

### Domain 7: Waves & Optics (16 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`water_wave`** | Sinusoidal water surface wave with transparent depth gradient | `#38bdf8` / `#0284c7` |
| **`sine_wave`** | Pure harmonic sine curve showing crests, troughs, and baseline | `#38bdf8` / `#64748b` |
| **`standing_wave`** | Standing wave envelope with stationary nodes and oscillating antinodes | `#38bdf8` / `#fbbf24` |
| **`circular_ripple`** | Concentric circular wavefront ripples emanating from central point | `#38bdf8` / `#0ea5e9` |
| **`convex_lens`** | Biconvex optical converging glass lens with refraction axis | `#38bdf8` / `#e0f2fe` |
| **`concave_lens`** | Biconcave optical diverging glass lens narrower at center than edges | `#38bdf8` / `#e0f2fe` |
| **`plane_mirror`** | Flat front-surface optical mirror with rear diagonal hatching | `#cbd5e1` / `#64748b` |
| **`concave_mirror`** | Curved converging concave spherical reflector focusing rays to focus | `#cbd5e1` / `#64748b` |
| **`convex_mirror`** | Curved diverging convex spherical reflector with virtual focus | `#cbd5e1` / `#64748b` |
| **`optical_prism`** | Equilateral glass prism displaying chromatic dispersion into spectrum | `#38bdf8` / `#ef4444` |
| **`beam_splitter`** | Optical cube beam splitter dividing incoming ray into two paths | `#38bdf8` / `#fbbf24` |
| **`laser_diode`** | Collimated laser module emitting high-intensity coherent beam | `#ef4444` / `#64748b` |
| **`diffraction_slit`** | Aperture barrier mask with twin slits generating interference pattern | `#64748b` / `#38bdf8` |
| **`polarizer`** | Linear polarizing filter plate with parallel transmission grid axis | `#38bdf8` / `#94a3b8` |
| **`fiber_optic`** | Curving optical fiber demonstrating total internal reflection along core | `#38bdf8` / `#ef4444` |
| **`interferometer`** | Michelson optical interferometer layout with splitter and mirrors | `#38bdf8` / `#ef4444` |

---

### Domain 8: Electromagnetism & Circuits (16 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`resistor`** | Standard zigzag electronic schematic resistor with lead terminals | `#38bdf8` / `#94a3b8` |
| **`capacitor`** | Parallel plate dielectric capacitor schematic with terminals | `#38bdf8` / `#64748b` |
| **`inductor`** | Coiled inductor schematic symbol with four magnetic wire loops | `#38bdf8` / `#94a3b8` |
| **`dc_battery`** | Direct current DC voltage cell symbol with long (+) and short (-) plates | `#38bdf8` / `#fbbf24` |
| **`ac_source`** | Alternating current AC generator schematic circle enclosing sine wave | `#38bdf8` / `#cbd5e1` |
| **`switch_spst`** | Single pole single throw SPST open knife switch with terminals | `#38bdf8` / `#94a3b8` |
| **`light_bulb`** | Incandescent lamp globe with tungsten filament crossed loops | `#fbbf24` / `#38bdf8` |
| **`voltmeter`** | Schematic voltmeter circle with central V badge and parallel leads | `#38bdf8` / `#ffffff` |
| **`ammeter`** | Schematic ammeter circle with central A badge and series leads | `#10b981` / `#ffffff` |
| **`ground_earth`** | Standard electrical earth ground symbol with descending bars | `#94a3b8` / `#64748b` |
| **`bar_magnet`** | Dipolar permanent bar magnet with red North pole and blue South pole | `#ef4444` / `#3b82f6` |
| **`magnetic_compass`** | Pivoting magnetic compass needle with cardinal dial markings | `#ef4444` / `#cbd5e1` |
| **`solenoid`** | Electromagnetic helical coil wound tightly around iron core | `#f59e0b` / `#64748b` |
| **`lorentz_wire`** | Current carrying conductor showing Lorentz deflection force vector | `#38bdf8` / `#22c55e` |
| **`transformer`** | Magnetic laminated core transformer with primary and secondary coils | `#38bdf8` / `#fbbf24` |
| **`galvanometer`** | Center-zero sensitive galvanometer with bi-directional pointer needle | `#38bdf8` / `#ef4444` |

---

### Domain 9: Thermodynamics & Fluid Mechanics (14 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`piston_chamber`** | Gas expansion cylinder fitted with a movable compression piston head | `#38bdf8` / `#f97316` |
| **`thermometer`** | Capillary glass thermometer with fluid reservoir and graduated marks | `#ef4444` / `#cbd5e1` |
| **`carnot_engine`** | Heat engine diagram transferring heat from hot source to cold sink | `#ef4444` / `#38bdf8` |
| **`heat_sink`** | Aluminum cooling heat sink with multiple vertical thermal fins | `#94a3b8` / `#ef4444` |
| **`venturi_tube`** | Bernoulli constriction pipe demonstrating velocity increase & pressure drop | `#38bdf8` / `#64748b` |
| **`fluid_streamline`** | Smooth laminar fluid streamlines curving cleanly around an obstacle | `#38bdf8` / `#94a3b8` |
| **`buoyancy_block`** | Buoyant solid block immersed in fluid with upward Archimedes force | `#38bdf8` / `#fbbf24` |
| **`pressure_dial`** | Circular pressure meter dial with pointer needle and danger zone | `#38bdf8` / `#ef4444` |
| **`bunsen_flame`** | Hot thermal flame showing outer envelope and blue inner reaction cone | `#38bdf8` / `#fbbf24` |
| **`stirling_cylinder`** | Stirling engine cylinder with hot and cold expansion zones | `#ef4444` / `#38bdf8` |
| **`u_tube_manometer`** | Glass U-tube liquid manometer indicating differential fluid pressure | `#38bdf8` / `#cbd5e1` |
| **`hydraulic_press`** | Pascal law hydraulic press with narrow master and broad slave pistons | `#38bdf8` / `#fbbf24` |
| **`calorimeter`** | Double-walled insulated calorimeter vessel with stirrer and thermometer | `#cbd5e1` / `#38bdf8` |
| **`heat_exchanger`** | Concentric counterflow heat exchange pipe with thermal gradient arrows | `#ef4444` / `#38bdf8` |

---

### Domain 10: Chemistry & Laboratory Apparatus (14 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`erlenmeyer_flask`** | Conical Erlenmeyer glass flask with narrow neck and solution | `#38bdf8` / `#10b981` |
| **`test_tube`** | Glass test tube with rounded hemispherical bottom and meniscus | `#38bdf8` / `#ec4899` |
| **`burette`** | Graduated titration burette column with stopcock valve and dispensing tip | `#cbd5e1` / `#38bdf8` |
| **`pipette`** | Suction transfer pipette with flexible rubber bulb head | `#cbd5e1` / `#f43f5e` |
| **`reagent_bottle`** | Glass chemical storage bottle with ground stopper cap and label | `#d97706` / `#f8fafc` |
| **`water_molecule`** | Bent $H_2O$ molecule showing oxygen bonded to two hydrogens at $104.5^\circ$ | `#ef4444` / `#f8fafc` |
| **`benzene_ring`** | Hexagonal aromatic benzene ring with alternating conjugated double bonds | `#38bdf8` / `#fbbf24` |
| **`gauze_stand`** | Ceramic wire gauze mesh supported on three-legged iron tripod | `#94a3b8` / `#475569` |
| **`petri_dish`** | Circular transparent agar culture plate with bacterial colony dots | `#38bdf8` / `#22c55e` |
| **`microscope`** | Laboratory optical compound microscope with eyepiece tube and stage | `#cbd5e1` / `#38bdf8` |
| **`spectrometer`** | Spectrophotometer instrument housing with cuvette slot and display | `#38bdf8` / `#fbbf24` |
| **`distillation_flask`** | Round-bottom distillation boiling flask with lateral condenser neck | `#38bdf8` / `#f97316` |
| **`graduated_cylinder`** | Tall cylindrical glass measuring cylinder with volume calibration ticks | `#cbd5e1` / `#38bdf8` |
| **`bunsen_burner`** | Laboratory gas burner with heavy base, air collar, and barrel chimney | `#94a3b8` / `#38bdf8` |

---

### Domain 11: Quantum Physics & Modern Physics (14 Models)
| Model | Description | Default Colors |
| :--- | :--- | :--- |
| **`bohr_atom`** | Bohr planetary atomic model with nucleus and quantized electron shells | `#38bdf8` / `#ef4444` |
| **`wave_packet`** | Localized quantum matter wave packet bounded in Gaussian envelope | `#38bdf8` / `#ec4899` |
| **`double_slit_detector`** | Double-slit aperture with quantum observer sensor collapsing wavefunction | `#38bdf8` / `#fbbf24` |
| **`photon_packet`** | Oscillating transverse electromagnetic photon packet wave with arrow | `#fbbf24` / `#ef4444` |
| **`potential_barrier`** | Finite potential barrier step with quantum wave tunneling exponentially | `#38bdf8` / `#64748b` |
| **`bloch_sphere`** | Bloch sphere representing single-qubit quantum superposition state | `#38bdf8` / `#ec4899` |
| **`stern_gerlach`** | Stern-Gerlach apparatus with shaped magnetic poles deflecting spins | `#ef4444` / `#38bdf8` |
| **`alpha_decay`** | Heavy radioactive nucleus undergoing alpha decay, emitting helium-4 | `#f59e0b` / `#ef4444` |
| **`feynman_vertex`** | QED interaction vertex with electron lines and virtual wavy photon | `#38bdf8` / `#fbbf24` |
| **`quantum_oscillator`** | Parabolic harmonic oscillator potential well with discrete energy tiers | `#38bdf8` / `#10b981` |
| **`cloud_chamber`** | Subatomic particle ionization tracks curling in magnetic field | `#38bdf8` / `#ffffff` |
| **`mass_spectrometer`** | Magnetic sector analyzer separating isotopes by mass-to-charge ratio | `#38bdf8` / `#f97316` |
| **`electron_spin`** | Fermion electron sphere rotating around spin vector with magnetic dipole | `#38bdf8` / `#fbbf24` |
| **`energy_levels`** | Quantized energy eigenstate ladder with upward/downward transition arrow | `#38bdf8` / `#ef4444` |

---

## 3. Registering Custom Community Models

You can register custom models at runtime using `AssetLibrary.register()`:

```ts
import { AssetLibrary } from '@learnit/runtime';

AssetLibrary.register({
  name: 'custom_drone',
  aliases: ['quadcopter', 'uav'],
  description: 'Four-rotor autonomous drone with landing gear.',
  defaultBounds: { minX: -25, minY: -15, maxX: 25, maxY: 15 },
  defaultColor: '#38bdf8',
  defaultSecondaryColor: '#64748b',
  draw: (ctx, options) => {
    const { color, secondaryColor } = options;
    ctx.save();
    // Custom Canvas2D vector drawing commands
    ctx.restore();
  }
});
```
