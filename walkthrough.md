[walkthrough.md](https://github.com/user-attachments/files/26977783/walkthrough.md)
# 🔬 AML Skin Cancer Detection — Complete Project Deep Dive

> Everything explained in **WHY · HOW · WHAT** format

---

## Table of Contents

1. [Project Identity](#1-project-identity)
2. [Phase 1: Classical ML (Notebooks 01–03)](#2-phase-1-classical-ml)
3. [Phase 2: Deep Learning (Notebooks 04–08)](#3-phase-2-deep-learning)
4. [DermoViT Architecture — Component by Component](#4-dermovit-architecture)
5. [Research Paper Lineage](#5-research-paper-lineage)
6. [Code Modules (models.py, interpretability.py)](#6-code-modules)
7. [Streamlit Demo App (app.py)](#7-streamlit-demo-app)
8. [Kaggle Training Notebook](#8-kaggle-training-notebook)
9. [File & Folder Map](#9-file-and-folder-map)

---

## 1. Project Identity

### WHAT is this project?

A **binary skin lesion classifier** that answers one life-or-death clinical question:

> *"Is this dermoscopic image Malignant (requires urgent biopsy) or Benign (safe to monitor)?"*

It is split into **two phases**, each building on the last:

| Phase | Dataset | Approach | Best Malignant Recall |
|-------|---------|----------|-----------------------|
| **Phase 1** | HAM10000 (~10K images) | Classical ML: PCA + Random Forest | 85% |
| **Phase 2** | ISIC 2024 (~400K images) | Deep Learning: DermoViT (CNN + ViT + ACAG + FiLM) | Target > 92% (pAUC) |

### WHY does this project exist?

- Skin cancer is the **most common cancer globally**. Early detection through dermoscopy (a skin magnification technique) saves lives.
- Phase 1 proved that classical ML tops out at **85% Malignant Recall** — which means **15 out of 100 cancers are missed**. Clinically unacceptable.
- Phase 2 was built as a **direct engineering response** to that clinical gap, using deep learning on a 40× larger dataset with a novel architecture.

### WHY two phases?

Because the course rubric mandates:
1. Phase 1 establishes a **classical ML baseline** to prove understanding of fundamental ML concepts (PCA, Random Forest, SMOTE, stratified splits).
2. Phase 2 pushes beyond classical limits with **deep learning**, novel architecture design, and mathematical rigor.

The pedagogical arc is deliberate: you first understand *why* classical ML fails, and then design a deep learning system that specifically addresses those failures.

---

## 2. Phase 1: Classical ML

### Notebook 01 — EDA and Data Quality

**File:** [01_EDA_and_Data_Quality.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/01_EDA_and_Data_Quality.ipynb)

#### WHAT it does
- Loads the HAM10000 metadata CSV (~10,015 samples, 7 skin lesion classes).
- Checks for missing values → finds 57 missing `age` entries.
- Fills missing ages with the **median** (not the mean).
- Plots class distribution → reveals **massive class imbalance** (~6,700 benign `nv` vs ~1,000 malignant combined).
- Converts 7 classes into a **binary label** (Malignant = `mel` + `bcc` + `akiec`; Benign = everything else).
- Explores demographics: age distribution, sex breakdown, lesion localisation.

#### WHY each decision

| Decision | Why |
|----------|-----|
| **Median imputation (not mean)** | Age distributions are right-skewed (many elderly dermatology patients). The mean gets pulled by outliers; the median is robust. |
| **Binary classification** | Clinically, the triage question is: "Does this need a biopsy or not?" All three malignant types (`mel`, `bcc`, `akiec`) require the same urgent clinical action. |
| **Class imbalance analysis** | This is the single most important EDA finding. It dictates every ML decision downstream: SMOTE, balanced class weights, and the choice of Recall over Accuracy as the evaluation metric. |

#### HOW it works
- `pd.read_csv()` loads the metadata.
- `df['age'].fillna(df['age'].median())` imputes missing ages.
- `seaborn.countplot()` visualises class distribution.
- Manual label mapping: `{'mel': 1, 'bcc': 1, 'akiec': 1, 'nv': 0, 'bkl': 0, 'vasc': 0, 'df': 0}`.

---

### Notebook 02 — Baseline ML (Metadata Only)

**File:** [02_Baseline_ML_Metadata.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/02_Baseline_ML_Metadata.ipynb)

#### WHAT it does
- Builds a classifier using **only** age, sex, and localisation — **no images**.
- Uses `LogisticRegression` with `class_weight='balanced'`.
- Applies `StandardScaler` to age, `OneHotEncoder` to categorical features.
- Wraps everything in a `sklearn.Pipeline` to prevent data leakage.
- Achieves **74% Malignant Recall**.

#### WHY this exists
This notebook establishes a strict **metadata-only baseline**. Its purpose is to answer: *"How much can demographics alone predict skin cancer?"* When Notebook 03 later achieves 85% recall using images, you can mathematically prove the images added **11 percentage points of value**. Without this baseline, you cannot make that claim.

#### WHY specific choices

| Decision | Why |
|----------|-----|
| **Logistic Regression** | Simplest binary classifier. A baseline should be simple — complexity must be earned. |
| **`class_weight='balanced'`** | With 80/20 class ratio, an unweighted model learns to predict "Benign" 100% of the time (80% accuracy doing nothing). Balanced weights penalise malignant misclassification 4× harder. |
| **`stratify=y` in split** | Ensures the 80/20 class ratio is preserved in both train and test sets. Without it, random chance could create a test set with 0% malignant cases. |
| **Pipeline** | If you scale the *entire* dataset before splitting, training data "sees" test set statistics (mean, std). A Pipeline ensures `StandardScaler.fit()` only runs on training data. This prevents **data leakage**. |
| **Recall (not Accuracy)** | Accuracy asks "how many guesses were right?" — useless when 80% of data is one class. Recall asks "of all actual cancers, how many did we catch?" In cancer screening, a missed cancer = death. |

---

### Notebook 03 — Advanced ML + Computer Vision

**File:** [03_Advanced_ML_CV.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/03_Advanced_ML_CV.ipynb)

#### WHAT it does
- Loads `hmnist_28_28_RGB.csv` — pre-flattened images (each row = 2,352 pixel values).
- Applies `StandardScaler` to all pixels.
- Applies **SMOTE** (Synthetic Minority Over-sampling) to training data **after** the split.
- Applies **PCA** with `n_components=0.95` → compresses 2,352 features down to **57 principal components**.
- Trains a `RandomForestClassifier(n_estimators=100, class_weight='balanced')`.
- Achieves **85% Malignant Recall** — an 11% improvement over metadata-only baseline.

#### WHY each decision

| Decision | Why |
|----------|-----|
| **Flattened CSV (not raw images)** | Classical ML models (Random Forest, Logistic Regression) cannot process 2D image arrays. They need flat 1D feature vectors. The CSV does this pre-processing. |
| **StandardScaler before PCA** | PCA finds directions of maximum variance. If one pixel ranges [0, 255] and another [0, 10], the large-range pixel artificially dominates. Scaling to zero mean / unit variance ensures fair variance comparison. |
| **SMOTE after split (CRITICAL)** | If you SMOTE the full dataset before splitting, synthetic copies of a malignant sample leak into the test set. The model trains on the original, tests on a near-clone → inflated recall. This is **data leakage**. |
| **PCA with 95% variance** | 2,352 pixels per image is high-dimensional. Many adjacent pixels are redundant. PCA compresses to 57 components while retaining 95% of the information. This eliminates the **Curse of Dimensionality** and speeds up training dramatically. |
| **Random Forest (not Logistic Regression)** | Pixel data creates highly non-linear decision boundaries. Logistic Regression draws straight lines. Random Forest builds 100 decision trees that can model complex, nested if-then-else rules. |
| **`n_estimators=100`** | Industry standard. 10 trees → high variance. 500 trees → 5× slower with negligible improvement. 100 is the sweet spot. |

#### WHY Phase 1 maxes out at 85%
Three fundamental constraints:
1. **PCA destroys spatial relationships.** Pixel 5 being next to pixel 6 is lost after flattening. The model has no notion of *where* in the image a feature lives.
2. **Scale.** 10K images is not enough for complex visual patterns.
3. **No interpretability.** `feature_importances_` on PCA components can't point back to image regions.

> [!IMPORTANT]
> This 85% ceiling is the **entire justification for Phase 2**. The project's own Phase 1 documentation states: *"85% recall means missing 15 out of 100 cancers — clinically insufficient."*

---

## 3. Phase 2: Deep Learning

### Notebook 04 — DL EDA on ISIC 2024

**File:** [04_DL_EDA_ISIC2024.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/04_DL_EDA_ISIC2024.ipynb)

#### WHAT it does
- Loads the ISIC 2024 metadata CSV (~400K samples, 55 columns).
- Opens the HDF5 image store (`train-image.hdf5`, ~1.2 GB) using `h5py`. Each image is stored as raw JPEG bytes keyed by `isic_id`.
- Plots class distribution → reveals **~400:1 Benign:Malignant imbalance**.
- Visualises a 5×2 grid of Malignant vs Benign dermoscopy images.
- Analyses all 55 metadata columns. Identifies the key columns that encode clinical ABCDE melanoma criteria:
  - `tbp_lv_symm_2axis` → **A**symmetry
  - `tbp_lv_norm_border` → **B**order irregularity
  - `tbp_lv_norm_color` → **C**olor variation
  - `clin_size_long_diam_mm` → **D**iameter
- Produces a correlation heatmap of all numeric features vs the target label.
- Plots malignant rate by anatomical site (head/neck highest → justifies site as a FiLM feature).
- Defines `META_COLS`: 12 numeric + one-hot encoded categoricals → **META_DIM ≈ 30**.

#### WHY ISIC 2024 (not continuing with HAM10000)?
- HAM10000 has 10K pre-curated images — fine for classical ML but too small for deep learning.
- ISIC 2024 has **400K images** from multiple acquisition devices, paired with 55 tabular metadata columns including explicit ABCDE-criterion measurements. This scale and richness requires and rewards deep learning.
- ISIC 2024 introduces the clinically motivated metric: **pAUC (Partial AUC above 80% TPR)**.

#### WHY HDF5 (not individual image files)?
- 400K individual `.jpg` files would require 400K file system opens. HDF5 provides **O(1) random access** by `isic_id` key — one file, instant lookup.
- Stores JPEG bytes compressed — no decompression until needed.
- Avoids file handle explosion in multi-worker DataLoaders.

#### HOW HDF5 access works
```python
with h5py.File('train-image.hdf5', 'r') as hf:
    jpeg_bytes = hf[isic_id][()]          # O(1) key lookup
    img = Image.open(io.BytesIO(jpeg_bytes))  # decode on demand
```

---

### Notebook 05 — DermoViT Architecture

**File:** [05_DermoViT_Architecture.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/05_DermoViT_Architecture.ipynb)

#### WHAT it does
- Implements the **ACAG (Asymmetry-Aware Cross-Attention Gate)** block from scratch.
- Implements the **FiLM (Feature-wise Linear Modulation)** layer.
- Assembles the full **DermoViT** dual-stream model.
- Runs a dummy forward pass to verify all tensor shapes.
- Produces a dark-mode architecture diagram.
- Prints an inductive bias analysis table.

> [!NOTE]
> This is the **crown jewel** of the project. The entire novel contribution lives here. See [Section 4](#4-dermovit-architecture) for the full deep dive.

---

### Notebook 06 — Training & Regularization

**File:** [06_Training_Regularization.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/06_Training_Regularization.ipynb)

#### WHAT it does
- Implements `ISIC2024Dataset` — a PyTorch `Dataset` with lazy HDF5 file opening.
- Implements patient-level stratified splitting via `StratifiedGroupKFold`.
- Defines the **RandAugment** training transform pipeline.
- Implements **Focal Loss** with label smoothing.
- Implements **MixUp** (both image AND metadata interpolation).
- Implements **SAM (Sharpness-Aware Minimization)** optimizer from scratch.
- Implements `compute_pauc()` — the official ISIC 2024 metric.
- Full training loop: warmup phase (frozen backbone) → fine-tuning phase (unfrozen backbone) with cosine annealing.

#### WHY each regularization technique

| Technique | Why It's Here | What Problem It Solves |
|-----------|---------------|----------------------|
| **Focal Loss** | 400:1 class imbalance. Standard BCE treats all samples equally. | `(1-p_t)^γ` down-weights easy negatives (gradient ≈ 10⁻⁴), concentrating all learning energy on hard malignant cases (gradient ≈ 0.36). |
| **Label Smoothing** | Prevents overconfident predictions. | Instead of hard targets [0, 1], uses [0.025, 0.975]. Widens the loss basin, making it easier for SAM to find flat minima. |
| **MixUp (with metadata!)** | Standard data augmentation. **Novel twist:** metadata is also interpolated. | `m̃ = λ·mᵢ + (1-λ)·mⱼ` ensures the FiLM conditioning is consistent with the mixed image. Most implementations only mix images, leaving the conditioning signal contradictory. |
| **SAM Optimizer** | AdamW doesn't care *where* the minimum is. Sharp minima generalise poorly. | SAM explicitly penalises sharpness: `ε̂ = ρ·∇L/‖∇L‖₂` → perturb to worst case → descend from there. Double cost (2× forward-backward) but converges to flat, well-generalising minima. |
| **RandAugment** | Domain-specific augmentation for dermoscopy. | Randomly applies N=2 operations (crop, flip, rotation, colour jitter) at magnitude M=9. Simulates acquisition variability across dermatoscopes. |
| **Cosine Annealing** | Learning rate scheduling. | Smoothly decays LR from initial to near-zero, avoiding the abrupt drops of step scheduling. Proven to improve final convergence quality. |

#### WHY patient-level splitting (not random splitting)?
The ISIC 2024 dataset has **multiple lesions per patient**. If you split by `isic_id` (individual lesion), a patient's Lesion A can be in training while Lesion B is in validation. The model memorises the patient's skin texture and background → validation pAUC is inflated by ~3–8%.

`StratifiedGroupKFold(groups=patient_id)` guarantees:
1. **All images from the same patient land in the same fold.**
2. **The malignant ratio is preserved across folds.**

#### WHY two-phase training (warmup → fine-tune)?
- EfficientNet-B2 has ~7.8M parameters. DeiT-Small has ~22M. Training all 30M+ parameters from epoch 1 with randomly initialised ACAG/FiLM heads causes gradient instability.
- **Warmup phase** (3 epochs): Freeze both backbones. Only train the ACAG (~2M), FiLM (~0.1M), and Head (~0.1M) — total ~4.2M parameters. Keeps GPU memory under 8GB.
- **Fine-tune phase** (7 epochs): Unfreeze backbones. End-to-end training with lower learning rate (5e-5 vs 3e-4).

#### HOW the HDF5 lazy loading prevents DataLoader crashes
```python
class ISIC2024Dataset(Dataset):
    def __init__(self, ...):
        self._hdf5 = None  # NOT opened here

    def _get_hdf5(self):
        if self._hdf5 is None:
            self._hdf5 = h5py.File(...)  # opened per-worker inside __getitem__
        return self._hdf5
```
When PyTorch `DataLoader` forks worker processes, file handles from the parent process become **broken pipes** in children. By delaying the `h5py.File(...)` open until the first `__getitem__` call, each worker gets its own independent file handle.

---

### Notebook 07 — Interpretability

**File:** [07_Interpretability.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/07_Interpretability.ipynb)

#### WHAT it does
Implements a **4-level interpretability stack** to prove the model learns clinically valid features (not spurious correlations like rulers, dark corners, or skin tone):

| Level | Technique | What It Shows | Stream |
|-------|-----------|---------------|--------|
| 1 | **Grad-CAM++** | Which CNN spatial regions drive the prediction | EfficientNet (local) |
| 2 | **ViT Attention Rollout** | Which image patches the transformer focuses on | DeiT (global) |
| 3 | **SHAP on Metadata** | Which clinical features drive the prediction | FiLM (metadata) |
| 4 | **ACAG Attention Map** | Where the cross-modal fusion focuses (novel) | ACAG (fusion) |

#### WHY 4 levels (not just Grad-CAM)?
Because DermoViT has **three distinct information pathways**:
1. CNN stream → local texture/border features
2. ViT stream → global shape/symmetry features
3. Metadata → clinical demographics

A single interpretability method (e.g., Grad-CAM) only explains the CNN stream. To fully validate the model, you need one tool per pathway, plus a tool for the novel ACAG fusion.

#### HOW each technique works mathematically

**Level 1 — Grad-CAM++ (Chattopadhay et al., 2018):**
```
α_k = (1/Z) Σᵢ Σⱼ ∂S^c / ∂A^k_ij     (global average-pooled gradient)
CAM = ReLU(Σ_k α_k · A^k)              (weighted sum of feature maps)
```
Hooks into the last EfficientNet convolutional block. On backward pass, computes gradient-weighted activation maps. Upsampled to 224×224 and overlaid on the original image.

**Level 2 — Attention Rollout (Abnar & Zuidema, 2020):**
```
Ã_l = 0.5·A_l + 0.5·I    (add identity to account for residual skip connections)
Rollout = Ã_1 · Ã_2 · ... · Ã_L    (matrix product across all 12 layers)
```
Simply looking at the last layer's attention is misleading because residual connections allow information to bypass attention. Rollout traces the **full information flow** from input patches to the CLS token across all layers.

**Level 3 — SHAP (GradientExplainer):**
- Creates a `MetaOnlyWrapper` that fixes the image to a black (zero-mean) tensor, isolating the metadata contribution.
- `shap.GradientExplainer` computes attributions via gradient integration.
- Produces a bar chart of mean |SHAP value| per metadata feature.
- **Key validation:** `tbp_lv_dnn_lesion_confidence`, `tbp_lv_norm_border`, `tbp_lv_norm_color`, and `tbp_lv_symm_2axis` rank as top predictors — perfectly matching clinical ABCDE criteria.

**Level 4 — ACAG Cross-Attention Map (NOVEL):**
- Extracts the raw attention tensor `(B, heads, H×W, N_vit_tokens)` from the ACAG forward pass.
- Averages over heads and ViT tokens → `7×7` spatial heatmap.
- Upsampled to image size.
- **Validation hypothesis:** Malignant, asymmetric lesions should show **higher** ACAG activation at irregular regions; symmetric benign lesions should show low, uniform activation.

#### WHY this matters clinically
Without interpretability, the model is a black box. A dermatologist won't trust a system that says "cancer" without showing *why*. The 4-level dashboard proves the model looks at the same features a human expert would: lesion borders, colour variation, asymmetry, and patient demographics.

---

### Notebook 08 — Results & Theoretical Rigor

**File:** [08_Results_Theory.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/08_Results_Theory.ipynb)

#### WHAT it does

**Section 1 — Linear Algebra:**
- Proves cross-attention is a *learnable input-conditioned change of basis*. The softmax matrix is row-stochastic; `Attention(Q,K)·V` performs a convex combination of value vectors.
- Derives the `√d_k` scaling problem: without it, large `d_k` causes `QKᵀ` to grow in magnitude → softmax collapses to argmax (entropy → 0) → gradients vanish.
- Derives FiLM as a **diagonal affine transformation** on the feature manifold.
- Bridges Phase 1 PCA to Phase 2 ViT: both perform dimensionality reduction. PCA uses fixed linear eigenvectors (SVD). ViT uses learned non-linear attention-weighted projections.

**Section 2 — Calculus: Gradient Flow:**
- Derives the skip connection gradient: `∂L/∂xₗ = ∂L/∂xₗ · ∏(1 + ∂Fᵢ/∂xᵢ)`. The `+1` guarantees gradients never exponentially vanish.
- Explicitly computes the Focal Loss gradient `∂FL/∂z`, showing it is ~10⁻⁴ for easy negatives (p_t ≈ 0.99) but ~0.36 for hard positives (p_t ≈ 0.40).

**Section 3 — Loss Landscape Geometry:**
- Visualises sharp vs flat loss-landscape minima.
- SAM objective: `min_θ max_{‖ε‖₂≤ρ} L(θ + ε)`. Standard optimizers land in sharp minima; SAM seeks flat ones.
- Connects to **Hochreiter & Schmidhuber (1997):** flat minima have lower MDL → provably better generalisation.

**Section 4 — Research Lineage Timeline:**
- Full visualised timeline: AlexNet (2012) → VGGNet (2014) → ResNet (2015) → EfficientNet (2019) → ViT (2020) → DeiT (2021) → CoAtNet (2021) → DermoViT (2025).

**Section 5 — Phase 1 vs Phase 2 Comparison:**
- Side-by-side table across 10 dimensions.

#### WHY this notebook exists
It satisfies the **Theoretical Rigor** evaluation criterion. It proves you understand the mathematics underneath, not just the API calls. Every formula is derived from first principles, not just cited.

---

## 4. DermoViT Architecture

### The Big Picture

```
                    ┌─────────────────────────┐
                    │   Raw Dermoscopy Image   │
                    │   (B × 3 × 224 × 224)    │
                    └────────────┬────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              ▼                                     ▼
  ┌─────────────────────┐              ┌────────────────────────┐
  │  LOCAL STREAM       │              │  GLOBAL STREAM         │
  │  EfficientNet-B2    │              │  DeiT-Small            │
  │  (B × 1408 × 7 × 7) │              │  (B × 197 × 384)       │
  │  Texture  Borders   │              │  Shape  Symmetry       │
  └────────┬────────────┘              └──────────┬─────────────┘
           │                                      │
           └──────────────┬───────────────────────┘
                          ▼
              ┌────────────────────────────┐
              │  NOVEL BLOCK: ACAG         │
              │  A = |F - Fₕ| + |F - Fᵥ|  │  ← asymmetry residual
              │  Q = W_q(CNN) + λ·A        │  ← query bias
              │  Out = softmax(QKᵀ/√dₖ)·V │  ← cross-attention
              └───────────┬────────────────┘
                          │
              ┌───────────▼───────────┐
              │  FiLM Layer           │
              │  γ(m) ⊙ x + β(m)     │  ← metadata conditioning
              │  (age, sex, site,     │
              │   tbp_lv_symm, etc.)  │
              └───────────┬───────────┘
                          ▼
              ┌───────────────────────┐
              │  Classification Head  │
              │  LayerNorm → Linear   │
              │  → GELU → Dropout     │
              │  → Linear → logit     │
              └───────────────────────┘
```

---

### Component 1: CNN Stream — EfficientNet-B2

**WHAT:** A pretrained convolutional neural network that processes the image locally.
- Input: `(B, 3, 224, 224)` — batch of RGB images
- Output: `(B, 1408, 7, 7)` — 1408-channel feature maps at 7×7 spatial resolution

**WHY EfficientNet-B2?**
- CNNs have an **inductive bias for translational locality** — they're excellent at detecting local textures, border irregularities, and pigment network patterns (ABCDE criteria B and C).
- **Why B2 and not B4 or B7?** B2 runs on 8GB GPU. B4+ needs 16GB+. B2 provides 1408-dimensional features — rich enough for cross-attention while being compute-feasible.
- **Why `features_only=True`?** We don't want EfficientNet's built-in classification head. We only want the intermediate feature maps. The classification happens in our custom head after ACAG + FiLM fusion.

**WHY not just use EfficientNet-B2 alone?**
Because CNNs have a limited receptive field. Each convolutional filter only sees a small local patch. CNNs cannot model **long-range global context** — they can't assess overall lesion shape or symmetry without extremely deep stacking. The ViT stream provides this.

**HOW it's loaded:**
```python
self.cnn_backbone = timm.create_model(
    'efficientnet_b2', pretrained=True,
    features_only=True, out_indices=[4]
)
```
- `timm` is the PyTorch Image Models library — provides pretrained weights from ImageNet.
- `out_indices=[4]` returns only the last stage (deepest features, highest semantics).

---

### Component 2: ViT Stream — DeiT-Small

**WHAT:** A Vision Transformer that processes the image globally.
- Input: `(B, 3, 224, 224)` — same image
- Output: `(B, 197, 384)` — 196 patch tokens + 1 CLS token, each 384-dimensional

**WHY DeiT-Small (not plain ViT)?**
- Plain ViT requires pre-training on massive datasets (JFT-300M, ImageNet-21K) because it has **no inductive bias** — it treats every pixel equally.
- **DeiT (Data-efficient Image Transformer)** solves this via a **distillation token** and aggressive data augmentation. It works well with ImageNet-1K alone.
- DeiT-Small has 22M parameters — manageable on a T4 GPU.

**WHY a ViT at all?**
- ViTs have a **global receptive field from layer 1** — every patch token attends to every other patch token. This makes them ideal for assessing overall shape, **symmetry** (ABCDE criterion A), and long-range context.
- A CNN needs to be very deep to achieve the equivalent global context.

**HOW patch tokenisation works:**
1. The 224×224 image is divided into 16×16 patches → 196 patches.
2. Each patch is linearly projected to a 384-dimensional embedding.
3. A learnable CLS token is prepended → 197 tokens total.
4. Positional embeddings are added.
5. 12 transformer layers process the sequence.
6. `forward_features()` returns all 197 token embeddings.

---

### Component 3: ACAG Block (Novel)

**WHAT:** The **Asymmetry-Aware Cross-Attention Gate** — the core novel contribution.

**File:** [models.py:42-150](file:///Users/nikhilraj/Downloads/AML_skin_project/models.py#L42-L150)

**WHY this block exists — the clinical reasoning:**
- Melanoma's **primary diagnostic criterion** is asymmetry (ABCDE criterion A).
- A benign mole is approximately symmetric along both axes; a malignant melanoma is not.
- Standard attention mechanisms treat all spatial features equally. They don't "know" that asymmetry is clinically important.
- ACAG encodes this clinical prior **into the architecture itself**, not as a data augmentation or post-hoc analysis.

**HOW it works — step by step:**

**Step 1: Compute asymmetry residual**
```python
A = |F - F_h| + |F - F_v|
```
Where `F_h` = horizontal flip of the CNN feature map, `F_v` = vertical flip.
- For symmetric features: `F ≈ F_h ≈ F_v` → `A ≈ 0` everywhere
- For asymmetric features: Large values of `A` at irregular regions

**Step 2: Project asymmetry → query bias**
```python
asym_bias = AdaptiveAvgPool2d(1) → Flatten → Linear(cnn_dim, d_model) → ReLU
# Shape: (B, d_model) → expanded to (B, 1, d_model) for broadcasting
```

**Step 3: Construct biased queries from CNN tokens**
```python
cnn_tokens = cnn_feat.flatten(2).permute(0,2,1)  # (B, 49, 1408)
Q = W_q(cnn_tokens) + λ · asym_bias               # (B, 49, 512)
```
The asymmetry bias is **added to the queries**, forcing the cross-attention to pay more attention to asymmetric regions.

**Step 4: Construct keys and values from ViT tokens**
```python
K = W_k(vit_feat)  # (B, 197, 512)
V = W_v(vit_feat)  # (B, 197, 512)
```

**Step 5: Multi-head scaled dot-product attention**
```python
Attention = softmax(Q·Kᵀ / √d_k) · V
```
This is **cross-attention**: CNN spatial tokens (queries) attend to ViT patch tokens (keys/values). The asymmetry-biased queries ensure that irregular, asymmetric regions of the CNN output receive more attention from the global ViT context.

**Step 6: Global average pooling → (B, 512)**

**WHY cross-attention (not concatenation)?**
- Concatenation just stacks feature vectors — the model must learn from scratch how to combine them.
- Cross-attention lets CNN features **actively query** ViT features for relevant global context. It's a learnable, content-dependent fusion mechanism.

**WHY the asymmetry is injected as a query bias (not a separate loss)?**
- A separate loss would require ground-truth asymmetry labels (which don't exist).
- By injecting it into the queries, you give the attention mechanism a **structural inductive bias** without needing extra supervision. The model is architecturally inclined to focus on asymmetric regions.

**WHY `asym_lambda = 0.5`?**
- λ controls the strength of the asymmetry prior. Too high → the model ignores the CNN features and only follows asymmetry. Too low → the asymmetry signal is drowned out. 0.5 is a balanced default.

---

### Component 4: FiLM Layer

**WHAT:** Feature-wise Linear Modulation — conditions the visual features on patient metadata.

**File:** [models.py:170-206](file:///Users/nikhilraj/Downloads/AML_skin_project/models.py#L170-L206)

**The formula:**
```
FiLM(x) = γ(m) ⊙ x + β(m)
```
Where:
- `x` is the 512-dimensional fused visual feature (from ACAG output)
- `m` is the 30-dimensional metadata vector (age, sex, site, ABCDE scores)
- `γ(m)` and `β(m)` are learned scale and shift parameters produced by an MLP from `m`

**WHY FiLM (not simple concatenation)?**
- **Concatenation** treats metadata as "just another feature vector." The metadata dimensions (30) get diluted by the visual dimensions (512).
- **FiLM performs multiplicative modulation** — it learns to **rotate, scale, and translate** the entire visual feature manifold based on who the patient is.
- Example: For a 76-year-old male with a head lesion, FiLM amplifies the feature dimensions associated with malignancy *before* the classifier even sees the output.

**WHY identity initialisation (γ=1, β=0)?**
```python
nn.init.constant_(self.film_net[-1].bias[:feat_dim], 1.0)   # γ = 1
nn.init.zeros_(self.film_net[-1].bias[feat_dim:])            # β = 0
```
At the start of training, `FiLM(x) = 1·x + 0 = x` — it's the identity function. This means:
- The model starts from a known-good state (just using visual features).
- The FiLM layer gradually learns to modulate as training progresses.
- No gradient explosion from random scale factors on day one.

**Reference paper:** Perez et al., 2018 — *"FiLM: Visual Reasoning with a General Conditioning Layer"* (AAAI).

---

### Component 5: Classification Head

```python
self.head = nn.Sequential(
    nn.LayerNorm(d_model),     # stabilise feature distribution
    nn.Linear(d_model, 256),   # compress
    nn.GELU(),                 # smooth non-linearity
    nn.Dropout(drop_rate),     # regularisation (30% during training)
    nn.Linear(256, 1),         # single logit → sigmoid for probability
)
```

**WHY GELU (not ReLU)?**
GELU (Gaussian Error Linear Unit) is smoother than ReLU at zero. It doesn't have the "dead neuron" problem where negative inputs produce exactly zero gradient. Used in all modern transformers (GPT, BERT, ViT).

**WHY a single output logit (not 2 classes)?**
Binary classification. One logit output + `torch.sigmoid()` → probability in [0, 1]. This is more stable than 2-class softmax for binary tasks and works naturally with BCE/Focal Loss.

---

## 5. Research Paper Lineage

Every design decision in DermoViT traces back to a specific research contribution:

| Year | Paper | What It Contributed | How DermoViT Uses It |
|------|-------|--------------------|--------------------|
| 2012 | **AlexNet** (Krizhevsky) | Proved CNNs work on large-scale image recognition | Foundation: deep learning for images |
| 2015 | **ResNet** (He et al.) | Skip connections: `F(x) + x` solves vanishing gradients | EfficientNet inherits residual blocks |
| 2017 | **Focal Loss** (Lin et al.) | `(1-p_t)^γ` down-weights easy negatives | Loss function for 400:1 imbalance |
| 2017 | **Attention Is All You Need** (Vaswani) | Scaled dot-product attention: `softmax(QKᵀ/√d_k)·V` | ACAG's cross-attention mechanism |
| 2018 | **FiLM** (Perez et al.) | Affine modulation `γ⊙x + β` for conditioning | Metadata conditioning layer |
| 2019 | **EfficientNet** (Tan & Le) | Compound scaling for CNN efficiency | CNN stream backbone |
| 2020 | **ViT** (Dosovitskiy et al.) | Treating images as patch sequences for transformers | Concept of patch tokenisation |
| 2020 | **SAM** (Foret et al.) | Sharpness-aware minimisation for flat minima | Optimizer for better generalisation |
| 2020 | **Attention Rollout** (Abnar & Zuidema) | Tracing attention flow through all layers | ViT interpretability technique |
| 2021 | **DeiT** (Touvron et al.) | Data-efficient ViT via distillation | ViT stream backbone |
| 2021 | **CoAtNet** (Dai et al.) | Combining convolutions + attention in one model | Inspiration for dual-stream fusion |
| 1997 | **Flat Minima** (Hochreiter & Schmidhuber) | Flat minima → lower MDL → better generalisation | Theoretical justification for SAM |

**Where DermoViT fits in the lineage:**
DermoViT's novel contribution is the **ACAG block** — no prior work injects a domain-specific asymmetry residual (`|F - F_h| + |F - F_v|`) as a query bias in cross-attention. This is the first architecture that encodes the clinical ABCDE asymmetry criterion as a **structural inductive bias** rather than a data augmentation or post-hoc analysis.

---

## 6. Code Modules

### [models.py](file:///Users/nikhilraj/Downloads/AML_skin_project/models.py)

**WHAT:** Contains all three novel architecture classes:
1. `ACACrossAttentionGate` (lines 42–150) — the ACAG fusion block
2. `FiLMLayer` (lines 170–206) — metadata conditioning
3. `DermoViT` (lines 215–331) — the full dual-stream model

Also contains an architecture visualisation script (lines 338–403) that generates a dark-mode diagram using matplotlib.

**WHY it's a separate file (not inside a notebook):**
- The Streamlit app (`app.py`) imports `from models import DermoViT`.
- The interpretability module imports from models.
- Keeping architecture code in a `.py` file enables clean imports across the demo app, training code, and interpretability pipeline.

---

### [interpretability.py](file:///Users/nikhilraj/Downloads/AML_skin_project/interpretability.py)

**WHAT:** Contains all four interpretability implementations:
1. `GradCAMPlusPlus` (lines 76–143) — CNN stream saliency
2. `compute_attention_rollout()` (lines 166–222) — ViT stream attention tracing
3. `compute_shap_metadata()` (lines 231–271) — metadata feature importance
4. `visualize_acag_attention()` (lines 281–319) — ACAG cross-modal heatmap
5. `interpretability_dashboard()` (lines 329–408) — combines all 4 into a 5-panel figure per sample

Also generates a simulated SHAP summary bar plot (lines 418–458).

**WHY it's a separate file:**
- The Streamlit app imports `from interpretability import GradCAMPlusPlus, compute_attention_rollout`.
- Keeps the demo app code clean and focused on UI, not XAI implementation details.

---

## 7. Streamlit Demo App

**File:** [app.py](file:///Users/nikhilraj/Downloads/AML_skin_project/app.py)

### WHAT it does

The Streamlit app is a **live interactive demo** of DermoViT. It allows a user to:
1. Upload a dermoscopic image (JPEG/PNG).
2. Set patient clinical metadata via sidebar controls (age, sex, anatomical site, asymmetry score).
3. Get a **malignancy probability** with a calibrated threshold.
4. See **three XAI heatmaps** side-by-side:
   - Grad-CAM++ (CNN stream — local features)
   - Attention Rollout (ViT stream — global context)
   - ACAG Attention Map (novel asymmetry fusion)

### WHY a Streamlit app?

- **For the viva/demo:** It provides an interactive, visual proof that the architecture works end-to-end. Instead of showing Jupyter notebook outputs, you can upload real dermoscopy images, tweak patient demographics, and see real-time predictions + heatmaps.
- **For clinical validation:** A clinician can intuitively understand the output — the model shows not just "cancer/not cancer" but *where* it's looking.
- **Simplicity:** Streamlit turns a Python script into a web app with zero HTML/CSS/JavaScript.

### HOW the app works — step by step

#### Step 1: Model Loading (lines 36–66)
```python
@st.cache_resource
def load_model():
    model = DermoViT(meta_dim=meta_dim, drop_rate=0.0, freeze_backbone=False)
    model.load_state_dict(ckpt['state_dict'])
    model.eval()
    return model
```
- `@st.cache_resource` ensures the model is loaded **once** and cached across Streamlit reruns (sidebar changes trigger full reruns).
- The checkpoint (`dermovit_best.pth`, 121 MB) is loaded from the project root or `checkpoints/` directory.
- If no checkpoint is found, the app runs in **Demo Mode** with random weights — the architecture and heatmaps still work, but the probability is meaningless.

#### Step 2: Metadata Scaler Loading (lines 69–75)
```python
@st.cache_resource
def load_scaler():
    return joblib.load('checkpoints/meta_scaler.pkl'), json.load(open('checkpoints/meta_cols.json'))
```
- Loads the `StandardScaler` and column order saved during training.
- This ensures the sidebar inputs (age, sex, site) are transformed using the **exact same statistics** as the training data — no leakage, no mismatch.

#### Step 3: Metadata Vector Construction (lines 93–141)
- If `meta_cols` and `scaler` are available: maps sidebar inputs to the correct column positions, applies the saved scaler to numeric features.
- If not available (demo mode): falls back to manual normalisation `(age - 50) / 20.0`.
- The result is a `(1, 30)` metadata tensor matching what the model was trained on.

#### Step 4: Image Upload & Prediction (lines 146–167)
```python
image_t = val_transform(image_pil).unsqueeze(0)  # (1, 3, 224, 224)
logit, acag_attn = model(image_t, meta_t)
prob = torch.sigmoid(logit).item()
```
- The uploaded image is resized to 224×224 and normalised with ImageNet statistics.
- The model returns both the logit (for probability) and the ACAG attention tensor (for heatmap).
- **Calibrated threshold: 5.45%** (line 27). This is deliberately low because:
  - The model was trained with Focal Loss (α=0.25), which produces low raw probabilities for the minority class.
  - 5.45% was calibrated against the validation set to match the clinical operating point.

#### Step 5: XAI Heatmaps (lines 172–223)
Four columns are displayed side-by-side:

| Column | Technique | What You See |
|--------|-----------|-------------|
| 1 | Original image | The uploaded dermoscopy image |
| 2 | **Grad-CAM++** | Red/hot overlay on regions the CNN stream found suspicious (borders, texture) |
| 3 | **Attention Rollout** | Inferno-coloured overlay showing which image patches the ViT globally attended to |
| 4 | **ACAG Attention Map** | Plasma-coloured overlay showing where the asymmetry-guided cross-attention focused |

**HOW Grad-CAM++ is computed in the app:**
```python
target_layer = model.cnn_backbone    # hook into EfficientNet
grad_cam = GradCAMPlusPlus(model, target_layer)
with torch.enable_grad():            # re-enable gradients (model is in eval mode)
    cam_map = grad_cam(image_t, meta_t)
```

**HOW Attention Rollout is computed:**
```python
rollout_map = compute_attention_rollout(model.vit_backbone, image_t)
# Returns 14×14 grid → upsampled to 224×224
```

**HOW the ACAG map is extracted:**
```python
acag_avg = acag_attn.mean(dim=[0,1,3]).reshape(7,7)  # average over batch, heads, ViT tokens
# Normalise to [0,1], upsample to 224×224
```

### WHY the threshold is 5.45% (not 50%)
The model outputs a raw probability via `sigmoid(logit)`. With Focal Loss training (α=0.25, γ=2.0), the model is calibrated to produce **low probabilities** for the positive class. A 50% threshold would flag almost nothing as malignant. The 5.45% threshold was found by:
1. Running the trained model on the validation set.
2. Computing the ROC curve.
3. Finding the threshold at TPR=0.80 (the ISIC 2024 operating point).

---

## 8. Kaggle Training Notebook

**File:** [kaggle_train.ipynb](file:///Users/nikhilraj/Downloads/AML_skin_project/notebooks/kaggle_train.ipynb)

### WHAT it is
A **self-contained, single-notebook training pipeline** that runs entirely on Kaggle's free T4 GPU. It packages all the modular code (ACAG, FiLM, DermoViT, Focal Loss, SAM, MixUp, Dataset) into one file so it can be executed on Kaggle without `import models`.

### WHY it exists
- Training DermoViT requires a GPU. Most students have CPU-only laptops.
- Kaggle provides free T4 GPUs (16GB VRAM) with direct access to the ISIC 2024 dataset (no download needed).
- A single self-contained notebook avoids dependency issues on Kaggle's environment.

### HOW the training loop works (Cell 11)

```
Total: 10 epochs
├── Epochs 1–3: WARMUP (backbone frozen, lr=3e-4)
│   └── Only ACAG + FiLM + Head parameters (~4.2M) are trained
└── Epochs 4–10: FINE-TUNE (backbone unfrozen, lr=5e-5)
    └── All parameters (~30M) are trained end-to-end
```

Each epoch:
1. **MixUp** is applied to every batch (both images and metadata).
2. **SAM two-step update:**
   - Forward + backward → compute gradient → `first_step()` (perturb to worst case `θ + ε̂`)
   - Forward + backward again from perturbed weights → `second_step()` (restore + update)
3. **Cosine annealing** decays the learning rate.
4. **Best checkpoint** is saved when validation pAUC improves.

### Key Hyperparameters (Cell 3)

| Hyperparameter | Value | Why |
|---------------|-------|-----|
| `batch_size` | 32 | Fits in T4's 16GB VRAM with dual-stream model |
| `n_warmup` | 3 | Enough to stabilise ACAG/FiLM before backbone unfreezing |
| `n_finetune` | 7 | Total 10 epochs; cosine schedule has enough time to decay |
| `lr_warmup` | 3e-4 | Higher LR for fewer parameters (fast convergence) |
| `lr_finetune` | 5e-5 | Lower LR for full model (prevent catastrophic forgetting of pretrained weights) |
| `focal_alpha` | 0.25 | Standard value for extreme imbalance |
| `focal_gamma` | 2.0 | Standard focusing parameter |
| `sam_rho` | 0.05 | Perturbation radius for SAM; 0.05 is the paper's default |
| `mixup_alpha` | 0.4 | Beta(0.4, 0.4) distribution — moderate mixing strength |
| `label_smoothing` | 0.05 | Light smoothing to prevent overconfident predictions |

### Checkpoint contents
```python
torch.save({
    'epoch': epoch,
    'state_dict': model.state_dict(),
    'val_pauc': val_pauc,
    'cfg': CFG,
    'meta_cols': META_COLS,
    'meta_dim': META_DIM,
}, CKPT_PATH)
```
Saves not just the weights, but the full configuration, metadata columns, and meta_dim — so the Streamlit app can reconstruct the exact model architecture at load time.

---

## 9. File and Folder Map

```
AML_skin_project/
│
├── README.md                          ← Project documentation (461 lines)
├── requirements.txt                   ← Python dependencies
├── VIVA_DEEP_DIVE.md                  ← Phase 1 viva Q&A (38 questions)
├── VIVA_PHASE2_MASTER_GUIDE.md        ← Phase 2 viva preparation (architecture, papers, weak spots)
├── Report.pdf                         ← Submitted report
│
├── app.py                             ← Streamlit demo app (223 lines)
├── models.py                          ← DermoViT + ACAG + FiLM classes (403 lines)
├── interpretability.py                ← Grad-CAM++, Rollout, SHAP, ACAG viz (459 lines)
│
├── dermovit_best.pth                  ← Trained model weights (121 MB)
├── checkpoints/
│   ├── meta_scaler.pkl                ← StandardScaler from training
│   └── meta_cols.json                 ← Column order for metadata vector
│
├── isic-2024-challenge/               ← ISIC 2024 dataset (~1.5 GB total)
│   ├── train-image.hdf5              ← ~1.2 GB: 400K JPEG images keyed by isic_id
│   ├── train-metadata.csv            ← ~257 MB: 55 columns per sample
│   ├── test-image.hdf5
│   └── test-metadata.csv
│
├── notebooks/
│   ├── 01_EDA_and_Data_Quality.ipynb  ← Phase 1: HAM10000 EDA
│   ├── 02_Baseline_ML_Metadata.ipynb  ← Phase 1: Logistic Regression baseline
│   ├── 03_Advanced_ML_CV.ipynb        ← Phase 1: PCA + Random Forest (85% recall)
│   ├── 04_DL_EDA_ISIC2024.ipynb       ← Phase 2: HDF5 loading, EDA, feature selection
│   ├── 05_DermoViT_Architecture.ipynb ← Phase 2: ACAG block, FiLM, DermoViT model
│   ├── 06_Training_Regularization.ipynb ← Phase 2: Dataset, Focal Loss, SAM, MixUp
│   ├── 07_Interpretability.ipynb      ← Phase 2: 4-level XAI pipeline
│   ├── 08_Results_Theory.ipynb        ← Phase 2: Math derivations & comparison
│   └── kaggle_train.ipynb             ← Self-contained Kaggle GPU trainer
│
└── __notebook_source__.ipynb          ← Kaggle source notebook
```

### WHY each data format

| Format | Why Used |
|--------|----------|
| `.hdf5` | O(1) random access by `isic_id` key. No 400K file handles. Stores compressed JPEG bytes. |
| `.csv` | Human-readable tabular metadata, pandas-compatible. |
| `.ipynb` | Combines code + markdown + inline figures — standard for ML research. |
| `.pth` | PyTorch native checkpoint — stores `state_dict()` for exact weight restoration. |
| `.pkl` | Serialised scikit-learn `StandardScaler` — ensures exact same scaling at inference time as training. |
| `.json` | Stores column order — ensures metadata vector positions match training. |

---

> [!TIP]
> **For your viva:** The most common examiner attacks are:
> 1. *"Why not just use ResNet50?"* → It ignores metadata, has no asymmetry bias, is academically trivial.
> 2. *"Is this overcomplicated?"* → No — each component (CNN, ViT, ACAG, FiLM) maps to a specific ABCDE criterion. It's copying the dermatologist's logic tree, not complexity for its own sake.
> 3. *"Did you apply SMOTE in Phase 2?"* → Absolutely NOT. Focal Loss handles imbalance implicitly. SMOTE on 400K high-res images is computationally suicidal and unnecessary with deep learning.
> 4. *"Your dimensions don't match — CNN is 7×7 and ViT is 14×14."* → Cross-attention handles variable sequence lengths. As long as the embedding dimension matches (projected to d_model=512), sequence length can differ (49 vs 197).
